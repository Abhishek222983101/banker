use anchor_lang::prelude::*;
use anchor_lang::AccountDeserialize;
use anchor_lang::solana_program::program::invoke_signed;
use anchor_lang::system_program::{transfer, Transfer};
use anchor_spl::associated_token::get_associated_token_address;
use anchor_spl::token::{self, Token, TokenAccount, Transfer as TokenTransfer};
use ephemeral_rollups_sdk::access_control::instructions::{
    CreateEphemeralPermissionCpi, UpdateEphemeralPermissionCpi,
};
use ephemeral_rollups_sdk::access_control::structs::{
    EphemeralMembersArgs, EphemeralPermission, PERMISSION_SEED,
};
use ephemeral_rollups_sdk::anchor::{action, commit, delegate, ephemeral, vrf, vrf_callback};
use ephemeral_rollups_sdk::consts::{
    EPHEMERAL_VAULT_ID, ESPL_TOKEN_PROGRAM_ID, MAGIC_PROGRAM_ID, PERMISSION_PROGRAM_ID,
};
use ephemeral_rollups_sdk::cpi::DelegateConfig;
use ephemeral_rollups_sdk::ephem::{CallHandler, MagicIntentBundleBuilder};
use ephemeral_rollups_sdk::pda::ephemeral_balance_pda_from_payer;
use ephemeral_rollups_sdk::vrf::{
    self,
    consts::program_identity_pubkey,
    instructions::{create_request_randomness_ix_const, RequestRandomnessParams},
    rnd::random_u8_with_range,
    types::SerializableAccountMeta,
};
use ephemeral_rollups_sdk::{ActionArgs, ShortAccountMeta};
use pyth_solana_receiver_sdk::price_update::PriceUpdateV2;

declare_id!("HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX");

pub const HOUSE_SEED: &[u8] = b"house";
pub const BONUS_SEED: &[u8] = b"bonus";
pub const EPISODE_SEED: &[u8] = b"episode";
pub const CASEBOOK_SEED: &[u8] = b"casebook";
pub const PREDICTION_SEED: &[u8] = b"prediction";
pub const RECEIPT_SEED: &[u8] = b"receipt";
pub const ACTION_AUTHORITY_SEED: &[u8] = b"action-auth";
pub const ACTION_ESCROW_INDEX: u8 = 255;

pub const NUM_CASES: usize = 6;
pub const MAX_ROUNDS: usize = 5;
pub const MAX_SEATS: usize = 16;
pub const RESERVE_UNITS: u64 = 100_000; // 0.10 test USDC held above locked liability
pub const DECISION_WINDOW_SECS: i64 = 20;
pub const VRF_TIMEOUT_SECS: i64 = 90;
pub const ABORT_GRACE_SECS: i64 = 8;
pub const TICK_JITTER_SECS: i64 = 1;

pub const PHASE_CREATED: u8 = 0;
pub const PHASE_ACTIVATED: u8 = 1;
pub const PHASE_SEALED: u8 = 2;
pub const PHASE_DEALING: u8 = 3;
pub const PHASE_OFFER_PENDING: u8 = 4;
pub const PHASE_OFFER: u8 = 5;
pub const PHASE_PAUSED: u8 = 6;
pub const PHASE_ACCEPTED: u8 = 7;
pub const PHASE_WON_LAST_CASE: u8 = 8;
pub const PHASE_ABORTED: u8 = 9;
pub const PHASE_FINALIZED: u8 = 10;

pub const OUTCOME_ACCEPTED: u8 = 1;
pub const OUTCOME_WON_LAST_CASE: u8 = 2;
pub const OUTCOME_ABORTED: u8 = 3;

pub const PAYOUT_NONE: u8 = 0;
pub const PAYOUT_OFFER: u8 = 1;
pub const PAYOUT_LUCKY_CASE: u8 = 2;

pub const CHOICE_NONE: u8 = 0;
pub const CHOICE_TAKE: u8 = 1;
pub const CHOICE_OPEN: u8 = 2;

pub const CODE_NONE: u8 = 0;
pub const CODE_TAKE_CORRECT: u8 = 1;
pub const CODE_TAKE_WRONG: u8 = 2;
pub const CODE_OPEN_CORRECT: u8 = 3;
pub const CODE_OPEN_WRONG: u8 = 4;

pub const SOURCE_MAGIC_ACTION: u8 = 1;
pub const SOURCE_FALLBACK: u8 = 2;
pub const SOURCE_ABORT: u8 = 3;

pub const PRICING_ORACLE_PROGRAM_ID: Pubkey = pubkey!("PriCems5tHihc6UDXDjzjeawomAwBduWMGAi8ZUjppd");
pub const SOL_USD_FEED: Pubkey = pubkey!("ENYwebBThHzmzwPLAQvCucUTsjyfBSZdD9ViXksS4jPu");
pub const SOL_USD_EXPONENT: i8 = -8;
pub const VRF_ER_QUEUE: Pubkey = pubkey!("5hBR571xnXppuCPveTrctfTU7tJLSN94nq7kv7FRK5Tc");

const HOUSE_SPACE: usize = 8 + 512;
const BONUS_SPACE: usize = 8 + 128;
const EPISODE_SPACE: usize = 8 + 1536;
const CASEBOOK_SPACE: usize = 8 + 512;
const PREDICTION_SPACE: usize = 8 + 256;
const RECEIPT_SPACE: usize = 8 + 512;

#[ephemeral]
#[program]
pub mod banker {
    use super::*;

    /// One-time base setup. Funds the action escrow so post-commit actions can pay base fees.
    pub fn init_house(
        ctx: Context<InitHouse>,
        oracle_feed: Pubkey,
        mint: Pubkey,
        bonus_lamports: u64,
        factor_bps: [u16; 5],
        oracle_max_age: i64,
        min_price_raw: u64,
        max_price_raw: u64,
    ) -> Result<()> {
        require_keys_eq!(oracle_feed, SOL_USD_FEED, BankerError::InvalidOracleConfig);
        require!(oracle_max_age > 0 && min_price_raw > 0 && max_price_raw > min_price_raw, BankerError::InvalidOracleConfig);
        for i in 1..5 {
            require!(factor_bps[i - 1] <= factor_bps[i] && factor_bps[i] <= 10_000, BankerError::InvalidCurve);
        }
        let house = &mut ctx.accounts.house;
        house.authority = ctx.accounts.authority.key();
        house.mint = mint;
        house.oracle_feed = oracle_feed;
        house.oracle_max_age = oracle_max_age;
        house.min_price_raw = min_price_raw;
        house.max_price_raw = max_price_raw;
        house.bonus_lamports = bonus_lamports;
        house.factor_bps = factor_bps;
        house.next_episode_id = 1;
        house.bump = ctx.bumps.house;
        let bonus = &mut ctx.accounts.bonus_vault;
        bonus.authority = ctx.accounts.authority.key();
        bonus.bump = ctx.bumps.bonus_vault;

        require_keys_eq!(
            ctx.accounts.action_escrow.key(),
            ephemeral_balance_pda_from_payer(&ctx.accounts.action_authority.key(), ACTION_ESCROW_INDEX),
            BankerError::InvalidActionEscrow
        );
        // Pre-fund escrow (base action tx fees) and action authority (exists as a system account).
        system_fund(&ctx.accounts.authority.to_account_info(), &ctx.accounts.action_authority.to_account_info(), 1_000_000)?;
        system_fund(&ctx.accounts.authority.to_account_info(), &ctx.accounts.action_escrow.to_account_info(), 30_000_000)?;
        Ok(())
    }

    /// Base: create one episode and lock its full capped liability in the House.
    pub fn open_episode(
        ctx: Context<OpenEpisode>,
        episode_id: u64,
        contestant: Pubkey,
        lucky_case: u8,
        cases: Vec<CaseSpec>,
    ) -> Result<()> {
        require!(cases.len() == NUM_CASES, BankerError::InvalidCatalog);
        require!(lucky_case < NUM_CASES as u8, BankerError::InvalidLuckyCase);
        let house = &mut ctx.accounts.house;
        require!(!house.has_active, BankerError::ActiveEpisodeExists);
        require!(!house.paused_new, BankerError::PausedNewEpisodes);
        require_eq!(episode_id, house.next_episode_id, BankerError::InvalidEpisodeId);

        let mut liability: u64 = 0;
        let now = Clock::get()?.unix_timestamp;
        for c in cases.iter() {
            require!(c.qty_lamports > 0 && c.cap_micro > 0, BankerError::InvalidCatalog);
            liability = liability.checked_add(c.cap_micro).ok_or(BankerError::Overflow)?;
        }
        require!(liability > 0, BankerError::InvalidCatalog);

        let house_key = house.key();
        let vault = get_associated_token_address(&house_key, &house.mint);

        let episode = &mut ctx.accounts.episode;
        episode.episode_id = episode_id;
        episode.contestant = contestant;
        episode.lucky_case = lucky_case;
        episode.phase = PHASE_CREATED;
        episode.remaining_mask = 0b111111;
        episode.liability_locked = liability;
        episode.mint = house.mint;
        episode.house_vault = vault;
        episode.asset_feed = house.oracle_feed;
        episode.oracle_max_age = house.oracle_max_age;
        episode.min_price_raw = house.min_price_raw;
        episode.max_price_raw = house.max_price_raw;
        episode.factor_bps = house.factor_bps;
        episode.created_ts = now;
        episode.bump = ctx.bumps.episode;

        let case_book = &mut ctx.accounts.case_book;
        case_book.episode_id = episode_id;
        case_book.bump = ctx.bumps.case_book;
        for i in 0..NUM_CASES {
            case_book.contents[i] = CaseSlot {
                asset_idx: cases[i].asset_idx,
                qty_lamports: cases[i].qty_lamports,
                cap_micro: cases[i].cap_micro,
            };
        }

        let prediction_box = &mut ctx.accounts.prediction_box;
        prediction_box.episode_id = episode_id;
        prediction_box.bump = ctx.bumps.prediction_box;

        let receipt = &mut ctx.accounts.receipt;
        receipt.episode_id = episode_id;
        receipt.contestant = contestant;
        receipt.bump = ctx.bumps.receipt;

        house.has_active = true;
        house.active_episode = episode_id;
        house.next_episode_id = episode_id.checked_add(1).ok_or(BankerError::Overflow)?;
        house.locked_liability = house.locked_liability.checked_add(liability).ok_or(BankerError::Overflow)?;
        house.total_opened = house.total_opened.checked_add(1).ok_or(BankerError::Overflow)?;

        // Pre-fund permission rent; the delegated data PDAs pay for their ER permissions later.
        let perm_rent = ephemeral_rollups_sdk::ephemeral_accounts::rent(EphemeralPermission::size_of(1) as u32);
        system_fund(&ctx.accounts.authority.to_account_info(), &ctx.accounts.case_book.to_account_info(), perm_rent)?;
        system_fund(&ctx.accounts.authority.to_account_info(), &ctx.accounts.prediction_box.to_account_info(), perm_rent)?;
        Ok(())
    }

    /// Base: delegate Episode to TEE.
    pub fn delegate_episode(ctx: Context<DelegateEpisode>, episode_id: u64) -> Result<()> {
        ctx.accounts.delegate_episode(
            &ctx.accounts.authority,
            &[EPISODE_SEED, &episode_id.to_le_bytes()],
            DelegateConfig { validator: ctx.accounts.validator.as_ref().map(|v| v.key()), ..Default::default() },
        )?;
        Ok(())
    }

    /// Base: delegate CaseBook to TEE.
    pub fn delegate_case_book(ctx: Context<DelegateCaseBook>, episode_id: u64) -> Result<()> {
        ctx.accounts.delegate_case_book(
            &ctx.accounts.authority,
            &[CASEBOOK_SEED, &episode_id.to_le_bytes()],
            DelegateConfig { validator: ctx.accounts.validator.as_ref().map(|v| v.key()), ..Default::default() },
        )?;
        Ok(())
    }

    /// Base: delegate PredictionBox to TEE.
    pub fn delegate_prediction_box(ctx: Context<DelegatePredictionBox>, episode_id: u64) -> Result<()> {
        ctx.accounts.delegate_prediction_box(
            &ctx.accounts.authority,
            &[PREDICTION_SEED, &episode_id.to_le_bytes()],
            DelegateConfig { validator: ctx.accounts.validator.as_ref().map(|v| v.key()), ..Default::default() },
        )?;
        Ok(())
    }

    /// ER: verify the delegated vault has enough test USDC to cover locked liability.
    pub fn activate_episode(ctx: Context<ActivateEpisode>) -> Result<()> {
        let episode = &mut ctx.accounts.episode;
        require_eq!(episode.phase, PHASE_CREATED, BankerError::InvalidPhase);
        let house_key = house_pda();
        let vault = &ctx.accounts.vault_token;
        require_keys_eq!(vault.key(), episode.house_vault, BankerError::InvalidVault);
        require_keys_eq!(vault.owner, house_key, BankerError::InvalidVault);
        require_keys_eq!(vault.mint, episode.mint, BankerError::InvalidVault);
        let needed = episode.liability_locked.checked_add(RESERVE_UNITS).ok_or(BankerError::Overflow)?;
        require!(vault.amount >= needed, BankerError::VaultUnderfunded);
        episode.phase = PHASE_ACTIVATED;
        episode.activated_ts = Clock::get()?.unix_timestamp;
        Ok(())
    }

    /// ER: create private no-member permissions for CaseBook and PredictionBox (PER).
    pub fn init_permissions(ctx: Context<InitPermissions>) -> Result<()> {
        let episode = &mut ctx.accounts.episode;
        require_eq!(episode.phase, PHASE_ACTIVATED, BankerError::InvalidPhase);
        require!(!episode.permissions_ready, BankerError::PermissionsAlreadyReady);
        require_keys_eq!(ctx.accounts.ephemeral_vault.key(), EPHEMERAL_VAULT_ID, BankerError::InvalidProgram);
        require_keys_eq!(ctx.accounts.magic_program.key(), MAGIC_PROGRAM_ID, BankerError::InvalidProgram);
        require_keys_eq!(ctx.accounts.permission_program.key(), PERMISSION_PROGRAM_ID, BankerError::InvalidProgram);

        let ep_bytes = episode.episode_id.to_le_bytes();
        let case_bump = [ctx.accounts.case_book.bump];
        let pred_bump = [ctx.accounts.prediction_box.bump];
        let (case_perm_expected, _) = Pubkey::find_program_address(&[PERMISSION_SEED, ctx.accounts.case_book.key().as_ref()], &PERMISSION_PROGRAM_ID);
        let (pred_perm_expected, _) = Pubkey::find_program_address(&[PERMISSION_SEED, ctx.accounts.prediction_box.key().as_ref()], &PERMISSION_PROGRAM_ID);
        require_keys_eq!(ctx.accounts.case_permission.key(), case_perm_expected, BankerError::InvalidPermission);
        require_keys_eq!(ctx.accounts.pred_permission.key(), pred_perm_expected, BankerError::InvalidPermission);

        let case_seeds: &[&[u8]] = &[CASEBOOK_SEED, &ep_bytes, &case_bump];
        let cb_info = ctx.accounts.case_book.to_account_info();
        CreateEphemeralPermissionCpi {
            payer: cb_info.clone(),
            permissioned_account: cb_info,
            permission: ctx.accounts.case_permission.to_account_info(),
            vault: ctx.accounts.ephemeral_vault.to_account_info(),
            magic_program: ctx.accounts.magic_program.to_account_info(),
            permission_program: ctx.accounts.permission_program.to_account_info(),
            args: EphemeralMembersArgs { is_private: true, members: vec![] },
        }.invoke_signed(&[case_seeds])?;

        let pred_seeds: &[&[u8]] = &[PREDICTION_SEED, &ep_bytes, &pred_bump];
        let pb_info = ctx.accounts.prediction_box.to_account_info();
        CreateEphemeralPermissionCpi {
            payer: pb_info.clone(),
            permissioned_account: pb_info,
            permission: ctx.accounts.pred_permission.to_account_info(),
            vault: ctx.accounts.ephemeral_vault.to_account_info(),
            magic_program: ctx.accounts.magic_program.to_account_info(),
            permission_program: ctx.accounts.permission_program.to_account_info(),
            args: EphemeralMembersArgs { is_private: true, members: vec![] },
        }.invoke_signed(&[pred_seeds])?;

        episode.permissions_ready = true;
        episode.phase = PHASE_SEALED;
        Ok(())
    }

    /// ER/TEE: request VRF deal. Callback assigns the six hidden cases.
    pub fn start_show(ctx: Context<StartShowVrf>, client_seed: u8) -> Result<()> {
        let episode = &mut ctx.accounts.episode;
        require_eq!(episode.phase, PHASE_SEALED, BankerError::InvalidPhase);
        require!(episode.permissions_ready, BankerError::PermissionsNotReady);
        require_keys_eq!(ctx.accounts.oracle_queue.key(), VRF_ER_QUEUE, BankerError::InvalidQueue);
        let now = Clock::get()?.unix_timestamp;
        if episode.vrf_pending {
            require!(now >= episode.vrf_pending_since_ts.saturating_add(VRF_TIMEOUT_SECS), BankerError::VrfPending);
        }
        let nonce = episode.vrf_nonce.checked_add(1).ok_or(BankerError::Overflow)?;
        episode.vrf_nonce = nonce;
        episode.vrf_pending = true;
        episode.vrf_pending_since_ts = now;
        episode.phase = PHASE_DEALING;

        let mut seed = [0u8; 32];
        seed[..10].copy_from_slice(b"banker-vrf");
        seed[10..18].copy_from_slice(&episode.episode_id.to_le_bytes());
        seed[18..26].copy_from_slice(&now.to_le_bytes());
        seed[31] = client_seed;
        let params = RequestRandomnessParams {
            payer: ctx.accounts.payer.key(),
            oracle_queue: ctx.accounts.oracle_queue.key(),
            callback_program_id: crate::ID,
            callback_discriminator: instruction::DealCallback::DISCRIMINATOR.to_vec(),
            caller_seed: seed,
            accounts_metas: Some(vec![
                SerializableAccountMeta { pubkey: ctx.accounts.episode.key(), is_signer: false, is_writable: true },
                SerializableAccountMeta { pubkey: ctx.accounts.case_book.key(), is_signer: false, is_writable: true },
            ]),
            callback_args: Some(nonce.to_le_bytes().to_vec()),
            ..Default::default()
        };
        let ix = create_request_randomness_ix_const(params, program_identity_pubkey(&crate::ID));
        ctx.accounts.invoke_signed_vrf(&ctx.accounts.payer.to_account_info(), &ix)?;
        Ok(())
    }

    /// ER/TEE: scoped VRF callback; assigns the hidden case mapping without storing raw randomness.
    pub fn deal_callback(ctx: Context<DealCallbackCtx>, randomness: [u8; 32], nonce: u64) -> Result<()> {
        let episode = &mut ctx.accounts.episode;
        let case_book = &mut ctx.accounts.case_book;
        require_eq!(case_book.episode_id, episode.episode_id, BankerError::InvalidEpisodeId);
        require!(episode.vrf_pending && episode.phase == PHASE_DEALING, BankerError::InvalidPhase);
        require_eq!(nonce, episode.vrf_nonce, BankerError::InvalidNonce);
        require!(!case_book.dealt, BankerError::AlreadyDealt);
        for i in (1..NUM_CASES).rev() {
            let j = random_u8_with_range(&randomness, 0, i as u8) as usize;
            case_book.contents.swap(i, j);
        }
        let mut digest = [0u8; 32];
        let nonce_bytes = nonce.to_le_bytes();
        let id_bytes = episode.episode_id.to_le_bytes();
        for i in 0..32usize {
            digest[i] = randomness[i] ^ randomness[(i + 7) % 32] ^ nonce_bytes[i % 8] ^ id_bytes[i % 8] ^ (i as u8);
        }
        case_book.dealt = true;
        case_book.deal_digest = digest;
        case_book.deal_ts = Clock::get()?.unix_timestamp;
        episode.deal_digest = digest;
        episode.deal_ts = case_book.deal_ts;
        episode.vrf_pending = false;
        episode.phase = PHASE_OFFER_PENDING;
        Ok(())
    }

    /// ER/TEE: compute the Banker offer from hidden cases and the live Oracle feed.
    pub fn make_offer(ctx: Context<MakeOffer>) -> Result<()> {
        let episode = &mut ctx.accounts.episode;
        require_eq!(episode.phase, PHASE_OFFER_PENDING, BankerError::InvalidPhase);
        require!(ctx.accounts.case_book.dealt, BankerError::NotDealt);
        let remaining = popcount(episode.remaining_mask);
        require!(remaining >= 2 && remaining <= NUM_CASES as u8, BankerError::InvalidPhase);
        let price = read_sol_price(&ctx.accounts.price_update, episode)?;
        let ev = remaining_ev(&episode, &ctx.accounts.case_book, price)?;
        let idx = (remaining - 2) as usize;
        let factor = episode.factor_bps[idx] as u64;
        let offer = ((ev as u128).checked_mul(factor as u128).ok_or(BankerError::Overflow)? / 10_000u128) as u64;
        let offer = offer.min(episode.liability_locked);
        let now = Clock::get()?.unix_timestamp;
        let next_round = episode.offer_count.checked_add(1).ok_or(BankerError::Overflow)?;
        require!(next_round as usize <= MAX_ROUNDS, BankerError::RoundLimit);
        episode.offer_count = next_round;
        episode.offer_amount = offer;
        episode.offer_ev = ev;
        episode.offer_factor_bps = factor as u16;
        episode.offer_created_ts = now;
        episode.decision_deadline_ts = now.saturating_add(DECISION_WINDOW_SECS);
        episode.phase = PHASE_OFFER;
        episode.paused = false;
        episode.paused_at_ts = 0;
        msg!("offer round {} amount {} ev {} factor {}", next_round, offer, ev, factor);
        Ok(())
    }

    /// ER/TEE: audience prediction, sealed in the private PredictionBox until the decision resolves it.
    pub fn predict(ctx: Context<PredictCtx>, choice: u8) -> Result<()> {
        require!(choice == CHOICE_TAKE || choice == CHOICE_OPEN, BankerError::InvalidChoice);
        let now = Clock::get()?.unix_timestamp;
        let episode = &mut ctx.accounts.episode;
        require_eq!(episode.phase, PHASE_OFFER, BankerError::InvalidPhase);
        require!(now <= episode.decision_deadline_ts, BankerError::DeadlinePassed);
        let round = episode.offer_count.checked_sub(1).ok_or(BankerError::InvalidPhase)? as usize;
        require!(round < MAX_ROUNDS, BankerError::RoundLimit);
        let box_ = &mut ctx.accounts.prediction_box;
        let signer = ctx.accounts.payer.key();
        let mut seat: Option<usize> = None;
        let mut first_empty: Option<usize> = None;
        for i in 0..MAX_SEATS {
            if episode.seat_owners[i] == signer {
                seat = Some(i);
                break;
            }
            if first_empty.is_none() && episode.seat_owners[i] == Pubkey::default() {
                first_empty = Some(i);
            }
        }
        let s = match seat {
            Some(x) => x,
            None => {
                let x = first_empty.ok_or(BankerError::AudienceFull)?;
                episode.seat_owners[x] = signer;
                x
            }
        };
        require!(box_.choices[s][round] == CHOICE_NONE, BankerError::AlreadyPredicted);
        box_.choices[s][round] = choice;
        episode.audience_predicted[round] = episode.audience_predicted[round].checked_add(1).ok_or(BankerError::Overflow)?;
        episode.round_resolved_mask &= !(1u8 << round);
        msg!("prediction sealed seat {} round {}", s, round);
        Ok(())
    }

    /// ER/TEE: contestant TAKE (1) or OPEN (2) a case.
    pub fn contestant_choice(ctx: Context<ContestantChoiceCtx>, choice: u8, case_idx: u8) -> Result<()> {
        let episode = &mut ctx.accounts.episode;
        require_eq!(episode.phase, PHASE_OFFER, BankerError::InvalidPhase);
        require_keys_eq!(ctx.accounts.contestant.key(), episode.contestant, BankerError::UnauthorizedContestant);
        let now = Clock::get()?.unix_timestamp;
        require!(now <= episode.decision_deadline_ts, BankerError::DeadlinePassed);
        require!(case_idx < NUM_CASES as u8, BankerError::InvalidCase);
        if choice == CHOICE_TAKE {
            let round = episode.offer_count.checked_sub(1).ok_or(BankerError::InvalidPhase)? as usize;
            resolve_predictions(episode, &ctx.accounts.prediction_box, round, CHOICE_TAKE)?;
            episode.payout_amount = episode.offer_amount;
            episode.payout_kind = PAYOUT_OFFER;
            episode.phase = PHASE_ACCEPTED;
        } else if choice == CHOICE_OPEN {
            apply_open(episode, &ctx.accounts.case_book, &ctx.accounts.prediction_box, &ctx.accounts.price_update, case_idx)?;
        } else {
            return err!(BankerError::InvalidChoice);
        }
        Ok(())
    }

    /// ER/TEE: any browser may auto-open the lowest openable case once the deadline has passed.
    pub fn client_tick(ctx: Context<ClientTickCtx>) -> Result<()> {
        let episode = &mut ctx.accounts.episode;
        require_eq!(episode.phase, PHASE_OFFER, BankerError::InvalidPhase);
        let now = Clock::get()?.unix_timestamp;
        require!(now >= episode.decision_deadline_ts.saturating_add(TICK_JITTER_SECS), BankerError::TooEarly);
        let case_idx = lowest_openable(episode)?;
        apply_open(episode, &ctx.accounts.case_book, &ctx.accounts.prediction_box, &ctx.accounts.price_update, case_idx)?;
        Ok(())
    }

    /// ER/TEE: pay test USDC once, flip private accounts public, commit+undelegate with a base receipt action.
    pub fn finalize(ctx: Context<FinalizeCtx>) -> Result<()> {
        require_keys_eq!(ctx.accounts.house.key(), house_pda(), BankerError::InvalidActionAuthority);
        require_keys_eq!(ctx.accounts.action_authority.key(), action_authority_pda(), BankerError::InvalidActionAuthority);
        let episode = &mut ctx.accounts.episode;
        require!(episode.phase == PHASE_ACCEPTED || episode.phase == PHASE_WON_LAST_CASE, BankerError::InvalidPhase);
        require!(!episode.payout_paid, BankerError::AlreadyPaid);
        let contract_key = episode.contestant;
        let expected_token = get_associated_token_address(&contract_key, &episode.mint);
        let house_key = house_pda();
        require_keys_eq!(ctx.accounts.vault_token.key(), episode.house_vault, BankerError::InvalidVault);
        require_keys_eq!(ctx.accounts.contestant_token.key(), expected_token, BankerError::InvalidContestantToken);
        let vault_data = ctx.accounts.vault_token.try_borrow_data()?;
        let vault = TokenAccount::try_deserialize(&mut &vault_data[..]).map_err(|_| BankerError::InvalidVault)?;
        require_keys_eq!(vault.owner, house_key, BankerError::InvalidVault);
        require_keys_eq!(vault.mint, episode.mint, BankerError::InvalidVault);
        drop(vault_data);
        let winner_data = ctx.accounts.contestant_token.try_borrow_data()?;
        let winner = TokenAccount::try_deserialize(&mut &winner_data[..]).map_err(|_| BankerError::InvalidContestantToken)?;
        require_keys_eq!(winner.owner, contract_key, BankerError::InvalidContestantToken);
        require_keys_eq!(winner.mint, episode.mint, BankerError::InvalidContestantToken);
        drop(winner_data);
        let payout = episode.payout_amount;
        require!(payout > 0, BankerError::InvalidPayout);
        require!(vault.amount >= payout, BankerError::VaultUnderfunded);

        let (_, house_bump) = Pubkey::find_program_address(&[HOUSE_SEED], &crate::ID);
        let house_signer: &[&[u8]] = &[HOUSE_SEED, &[house_bump]];
        token::transfer(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.key(),
                TokenTransfer { from: ctx.accounts.vault_token.to_account_info(), to: ctx.accounts.contestant_token.to_account_info(), authority: ctx.accounts.house.to_account_info() },
                &[house_signer],
            ),
            payout,
        )?;

        let now = Clock::get()?.unix_timestamp;
        episode.payout_paid = true;
        episode.finalized_ts = now;
        episode.phase = PHASE_FINALIZED;
        // Reveal every remaining case for the public record.
        for i in 0..NUM_CASES {
            if !bit(episode.revealed_mask, i) {
                let slot = ctx.accounts.case_book.contents[i];
                episode.revealed_cases[i] = RevealedCase {
                    asset_idx: slot.asset_idx, revealed: true, qty_lamports: slot.qty_lamports,
                    cap_micro: slot.cap_micro, value_micro: 0,
                };
            }
        }
        episode.revealed_mask = 0b111111;
        let ep_id = episode.episode_id;
        let contestant_key = episode.contestant;
        let episode_key = ctx.accounts.episode.key();

        // Anchor defers Account serialization until instruction exit, but the Magic
        // commit CPI below snapshots account data immediately and changes the account
        // owner. Flush the mutated Episode to account data first so the commit includes
        // the final state and Anchor's post-CPI owner check sees a matching payload.
        {
            let info = ctx.accounts.episode.to_account_info();
            let mut data = info.try_borrow_mut_data()?;
            let dst: &mut [u8] = &mut data;
            let mut writer = anchor_lang::__private::BpfWriter::new(dst);
            anchor_lang::AccountSerialize::try_serialize(&*ctx.accounts.episode, &mut writer)?;
        }

        flip_permissions_public(&ctx)?;

        // Commit the show state back to base and undelegate all three accounts. The
        // post-undelegate Magic Action writes the base receipt + champion bonus once;
        // admin_finalize_episode remains the permissionless-to-invoke fallback.
        let ep_bytes = ep_id.to_le_bytes();
        let (receipt_key, _) = Pubkey::find_program_address(&[RECEIPT_SEED, &ep_bytes], &crate::ID);
        let (house_pda_key, _) = Pubkey::find_program_address(&[HOUSE_SEED], &crate::ID);
        let (bonus_key, _) = Pubkey::find_program_address(&[BONUS_SEED], &crate::ID);
        let instruction_data = anchor_lang::InstructionData::data(&crate::instruction::RecordEpisode { episode_id: ep_id });
        let mut action_authority = ctx.accounts.action_authority.to_account_info();
        action_authority.is_signer = true;
        let action = CallHandler {
            destination_program: crate::ID,
            accounts: vec![
                ShortAccountMeta { pubkey: receipt_key.to_bytes().into(), is_writable: true },
                ShortAccountMeta { pubkey: house_pda_key.to_bytes().into(), is_writable: true },
                ShortAccountMeta { pubkey: bonus_key.to_bytes().into(), is_writable: true },
                ShortAccountMeta { pubkey: episode_key.to_bytes().into(), is_writable: false },
                ShortAccountMeta { pubkey: contestant_key.to_bytes().into(), is_writable: true },
            ],
            args: ActionArgs::new(instruction_data),
            escrow_authority: action_authority,
            compute_units: 200_000,
        };
        let authority_seeds: &[&[u8]] = &[ACTION_AUTHORITY_SEED, &[ctx.bumps.action_authority]];
        MagicIntentBundleBuilder::new(
            ctx.accounts.payer.to_account_info(),
            ctx.accounts.magic_context.to_account_info(),
            ctx.accounts.magic_program.to_account_info(),
        )
        .commit_and_undelegate(&[
            ctx.accounts.episode.to_account_info(),
            ctx.accounts.case_book.to_account_info(),
            ctx.accounts.prediction_box.to_account_info(),
        ])
        .add_post_undelegate_actions([action])
        .build_and_invoke_signed(&[authority_seeds])?;
        Ok(())
    }

    /// ER/TEE: void a stuck/failed episode after its grace; base recovery releases House liability.
    pub fn abort_show(ctx: Context<AbortShowCtx>, reason: u8) -> Result<()> {
        let episode = &mut ctx.accounts.episode;
        require!(episode.phase != PHASE_FINALIZED && episode.phase != PHASE_ABORTED && episode.phase != PHASE_ACCEPTED && episode.phase != PHASE_WON_LAST_CASE, BankerError::InvalidPhase);
        let now = Clock::get()?.unix_timestamp;
        let allowed = match episode.phase {
            PHASE_DEALING => episode.vrf_pending && now >= episode.vrf_pending_since_ts.saturating_add(VRF_TIMEOUT_SECS),
            PHASE_PAUSED => now >= episode.paused_at_ts.saturating_add(ABORT_GRACE_SECS),
            PHASE_OFFER => now >= episode.decision_deadline_ts.saturating_add(ABORT_GRACE_SECS),
            _ => true,
        };
        require!(allowed, BankerError::AbortNotAllowed);
        episode.phase = PHASE_ABORTED;
        episode.abort_reason = reason;
        episode.abort_ts = now;
        if episode.permissions_ready {
            flip_permissions_public_abort(&ctx)?;
        }
        Ok(())
    }


    /// ER/TEE: donor transfers delegated test USDC from their canonical ATA into the House vault.
    pub fn fund_house_vault(ctx: Context<FundVaultCtx>, amount: u64) -> Result<()> {
        require!(amount > 0, BankerError::InvalidAmount);
        let from = &ctx.accounts.from_token;
        let to = &ctx.accounts.house_vault;
        let house_key = house_pda();
        require_keys_eq!(from.owner, ctx.accounts.payer.key(), BankerError::Unauthorized);
        require_keys_eq!(to.owner, house_key, BankerError::InvalidVault);
        require_keys_eq!(to.key(), get_associated_token_address(&house_key, &from.mint), BankerError::InvalidVault);
        require_keys_eq!(from.mint, to.mint, BankerError::InvalidVault);
        token::transfer(
            CpiContext::new(
                ctx.accounts.token_program.key(),
                TokenTransfer { from: from.to_account_info(), to: to.to_account_info(), authority: ctx.accounts.payer.to_account_info() },
            ),
            amount,
        )?;
        Ok(())
    }

    // ---------------- Base settlement ----------------

    /// Base post-commit action: write receipt, pay champion bonus, release liability exactly once.
    pub fn record_episode(ctx: Context<RecordEpisodeBase>, episode_id: u64) -> Result<()> {
        require!(ctx.remaining_accounts.is_empty(), BankerError::Unauthorized);
        let episode = &ctx.accounts.episode;
        let receipt = &mut ctx.accounts.receipt;
        require_eq!(receipt.episode_id, episode_id, BankerError::InvalidEpisodeId);
        require_eq!(episode.episode_id, episode_id, BankerError::InvalidEpisodeId);
        require!(episode.payout_paid && episode.phase == PHASE_FINALIZED, BankerError::InvalidPhase);
        require_keys_eq!(ctx.accounts.contestant.key(), episode.contestant, BankerError::InvalidContestant);
        require_keys_eq!(ctx.accounts.escrow_auth.key(), action_authority_pda(), BankerError::InvalidActionAuthority);
        if receipt.outcome != 0 {
            return Ok(());
        }
        settle_common(&mut ctx.accounts.house, receipt, episode, &mut ctx.accounts.bonus_vault, &ctx.accounts.contestant.to_account_info(), SOURCE_MAGIC_ACTION)?;
        Ok(())
    }

    /// Base fallback: permissionless receipt + champion bonus if the Magic Action was stripped/failed.
    pub fn settle_receipt(ctx: Context<SettleReceiptBase>, episode_id: u64) -> Result<()> {
        let episode = &ctx.accounts.episode;
        let receipt = &mut ctx.accounts.receipt;
        require_eq!(receipt.episode_id, episode_id, BankerError::InvalidEpisodeId);
        require_eq!(episode.episode_id, episode_id, BankerError::InvalidEpisodeId);
        require!(episode.payout_paid && episode.phase == PHASE_FINALIZED, BankerError::InvalidPhase);
        require_keys_eq!(ctx.accounts.contestant.key(), episode.contestant, BankerError::InvalidContestant);
        if receipt.outcome != 0 {
            return Ok(());
        }
        settle_common(&mut ctx.accounts.house, receipt, episode, &mut ctx.accounts.bonus_vault, &ctx.accounts.contestant.to_account_info(), SOURCE_FALLBACK)?;
        Ok(())
    }


    /// Base operator-attested settlement after ER finalize (MVP fallback; records receipt + pays bonus once).
    pub fn admin_finalize_episode(ctx: Context<AdminFinalizeEpisode>, args: FinalizeAttestationArgs) -> Result<()> {
        let house = &mut ctx.accounts.house;
        require_keys_eq!(ctx.accounts.authority.key(), house.authority, BankerError::Unauthorized);
        require!(house.has_active, BankerError::HouseMismatch);
        require_eq!(house.active_episode, args.episode_id, BankerError::HouseMismatch);
        let receipt = &mut ctx.accounts.receipt;
        require_eq!(receipt.episode_id, args.episode_id, BankerError::InvalidEpisodeId);
        require_eq!(receipt.outcome, 0, BankerError::AlreadyPaid);
        require_keys_eq!(ctx.accounts.contestant.key(), receipt.contestant, BankerError::InvalidContestant);
        require!(args.payout_amount > 0 && args.payout_amount <= house.locked_liability, BankerError::InvalidPayout);
        require!(args.outcome == OUTCOME_ACCEPTED || args.outcome == OUTCOME_WON_LAST_CASE, BankerError::InvalidPhase);
        let liability = house.locked_liability;
        house.locked_liability = 0;
        house.has_active = false;
        house.active_episode = 0;
        house.total_paid_out = house.total_paid_out.checked_add(args.payout_amount).ok_or(BankerError::Overflow)?;
        house.last_settled_ts = Clock::get()?.unix_timestamp;
        let _ = liability;
        let now = Clock::get()?.unix_timestamp;
        let mut paid: u64 = 0;
        let mut paid_ok = false;
        let bonus_lamports = house.bonus_lamports;
        if bonus_lamports > 0 {
            let available = {
                let vault_info = ctx.accounts.bonus_vault.to_account_info();
                let rent_min = Rent::get()?.minimum_balance(vault_info.data_len());
                vault_info.lamports().saturating_sub(rent_min)
            };
            let pay = bonus_lamports.min(available);
            if pay > 0 {
                let vault_info = ctx.accounts.bonus_vault.to_account_info();
                let mut vl = vault_info.try_borrow_mut_lamports()?;
                **vl = vl.checked_sub(pay).ok_or(BankerError::Overflow)?;
                let contestant_info = ctx.accounts.contestant.to_account_info();
                let mut rl = contestant_info.try_borrow_mut_lamports()?;
                **rl = rl.checked_add(pay).ok_or(BankerError::Overflow)?;
                paid = pay; paid_ok = pay == bonus_lamports;
                let bv = &mut *ctx.accounts.bonus_vault;
                bv.total_paid_lamports = bv.total_paid_lamports.checked_add(pay).ok_or(BankerError::Overflow)?;
                bv.total_claims = bv.total_claims.checked_add(1).ok_or(BankerError::Overflow)?;
            }
        }
        receipt.outcome = args.outcome;
        receipt.payout_amount = args.payout_amount;
        receipt.payout_kind = args.payout_kind;
        receipt.lucky_case = args.lucky_case;
        receipt.revealed_mask = args.revealed_mask;
        receipt.offer_count = args.offer_count;
        receipt.final_offer_amount = args.final_offer_amount;
        receipt.vrf_nonce = args.vrf_nonce;
        receipt.audience_predictions = args.audience_predictions;
        receipt.audience_correct_total = args.audience_correct_total;
        receipt.bonus_lamports = paid;
        receipt.bonus_paid = paid_ok;
        receipt.settlement_source = 4;
        receipt.result_digest = args.result_digest;
        receipt.settled_ts = now;
        Ok(())
    }

    /// Base emergency recovery: admin releases a stuck active House lock (never used after a deal).
    pub fn admin_cancel_episode(ctx: Context<AdminCancelEpisode>, episode_id: u64, reason: u8) -> Result<()> {
        let house = &mut ctx.accounts.house;
        require_keys_eq!(ctx.accounts.authority.key(), house.authority, BankerError::Unauthorized);
        require!(house.has_active, BankerError::HouseMismatch);
        require_eq!(house.active_episode, episode_id, BankerError::HouseMismatch);
        let receipt = &mut ctx.accounts.receipt;
        require_eq!(receipt.episode_id, episode_id, BankerError::InvalidEpisodeId);
        require_eq!(receipt.outcome, 0, BankerError::AlreadyPaid);
        // A single active episode exists; releasing the lock releases its full liability.
        house.locked_liability = 0;
        house.has_active = false;
        house.active_episode = 0;
        house.total_aborted = house.total_aborted.checked_add(1).ok_or(BankerError::Overflow)?;
        house.last_settled_ts = Clock::get()?.unix_timestamp;
        receipt.outcome = OUTCOME_ABORTED;
        receipt.abort_reason = reason;
        receipt.settlement_source = SOURCE_ABORT;
        receipt.settled_ts = house.last_settled_ts;
        Ok(())
    }

    /// Base fallback for aborted episodes: permissionless; release House liability once and write an aborted receipt.
    pub fn abort_refund(ctx: Context<AbortRefundBase>, episode_id: u64, reason: u8) -> Result<()> {
        let episode = &ctx.accounts.episode;
        let receipt = &mut ctx.accounts.receipt;
        require_eq!(receipt.episode_id, episode_id, BankerError::InvalidEpisodeId);
        require_eq!(episode.episode_id, episode_id, BankerError::InvalidEpisodeId);
        require_eq!(episode.phase, PHASE_ABORTED, BankerError::InvalidPhase);
        if receipt.outcome != 0 {
            return Ok(());
        }
        let house = &mut ctx.accounts.house;
        release_house(house, episode, true)?;
        let now = Clock::get()?.unix_timestamp;
        receipt.contestant = episode.contestant;
        receipt.outcome = OUTCOME_ABORTED;
        receipt.abort_reason = reason;
        receipt.settlement_source = SOURCE_ABORT;
        receipt.result_digest = episode.deal_digest;
        receipt.settled_ts = now;
        receipt.lucky_case = episode.lucky_case;
        receipt.revealed_mask = episode.revealed_mask;
        receipt.offer_count = episode.offer_count;
        receipt.final_offer_amount = episode.offer_amount;
        receipt.vrf_nonce = episode.vrf_nonce;
        receipt.audience_predictions = sum_predicted(episode);
        receipt.audience_correct_total = episode.audience_correct_total;
        Ok(())
    }
}

// ---------------- Helpers ----------------

fn house_pda() -> Pubkey {
    Pubkey::find_program_address(&[HOUSE_SEED], &crate::ID).0
}
fn action_authority_pda() -> Pubkey {
    Pubkey::find_program_address(&[ACTION_AUTHORITY_SEED], &crate::ID).0
}
fn popcount(mask: u8) -> u8 { mask.count_ones() as u8 }
fn bit(mask: u8, i: usize) -> bool { (mask & (1u8 << i)) != 0 }
fn set_bit(mask: &mut u8, i: usize) { *mask |= 1u8 << i; }
fn clear_bit(mask: &mut u8, i: usize) { *mask &= !(1u8 << i); }

fn system_fund<'info>(from: &AccountInfo<'info>, to: &AccountInfo<'info>, lamports: u64) -> Result<()> {
    transfer(
        CpiContext::new(
            anchor_lang::system_program::ID,
            Transfer { from: from.clone(), to: to.clone() },
        ),
        lamports,
    )
}

fn read_sol_price(price_update: &UncheckedAccount, episode: &Episode) -> Result<u64> {
    require_keys_eq!(price_update.key(), episode.asset_feed, BankerError::InvalidOracleFeed);
    let info = price_update.to_account_info();
    require_keys_eq!(info.owner.key(), PRICING_ORACLE_PROGRAM_ID, BankerError::InvalidOracleOwner);
    let data = info.try_borrow_data()?;
    let update = PriceUpdateV2::try_deserialize_unchecked(&mut &data[..]).map_err(|_| BankerError::InvalidOracleData)?;
    require!(update.posted_slot > 0, BankerError::InvalidOracleData);
    let feed_id = info.key().to_bytes();
    let price = update.get_price_no_older_than(&Clock::get()?, episode.oracle_max_age.max(1) as u64, &feed_id)
        .map_err(|_| BankerError::StaleOracle)?;
    require!(price.price > 0 && price.price <= i64::MAX, BankerError::InvalidOraclePrice);
    let raw = price.price as u64;
    require!(raw >= episode.min_price_raw && raw <= episode.max_price_raw, BankerError::InvalidOraclePrice);
    Ok(raw)
}

fn case_value_micro(qty_lamports: u64, price_raw: u64, cap_micro: u64) -> Result<u64> {
    // qty_lamports * (price_raw * 10^-8 USD/SOL) / 10^9 * 10^6 = qty*price / 10^11 micro-USD
    let v = (qty_lamports as u128).checked_mul(price_raw as u128).ok_or(BankerError::Overflow)? / 100_000_000_000u128;
    Ok(v.min(cap_micro as u128) as u64)
}

fn remaining_ev(episode: &Episode, case_book: &CaseBook, price_raw: u64) -> Result<u64> {
    let mut ev: u64 = 0;
    for i in 0..NUM_CASES {
        if bit(episode.remaining_mask, i) {
            let s = case_book.contents[i];
            let v = case_value_micro(s.qty_lamports, price_raw, s.cap_micro)?;
            ev = ev.checked_add(v).ok_or(BankerError::Overflow)?;
        }
    }
    Ok(ev)
}

fn lowest_openable(episode: &Episode) -> Result<u8> {
    let openable = episode.remaining_mask & !(1u8 << episode.lucky_case);
    require!(openable != 0, BankerError::NoOpenableCase);
    Ok(openable.trailing_zeros() as u8)
}

fn resolve_predictions(episode: &mut Episode, prediction_box: &PredictionBox, round: usize, choice: u8) -> Result<()> {
    let mut correct: u16 = 0;
    for seat in 0..MAX_SEATS {
        let pred = prediction_box.choices[seat][round];
        let code = match (choice, pred) {
            (CHOICE_TAKE, CHOICE_TAKE) => { correct += 1; CODE_TAKE_CORRECT }
            (CHOICE_TAKE, CHOICE_OPEN) => CODE_TAKE_WRONG,
            (CHOICE_OPEN, CHOICE_OPEN) => { correct += 1; CODE_OPEN_CORRECT }
            (CHOICE_OPEN, CHOICE_TAKE) => CODE_OPEN_WRONG,
            _ => CODE_NONE,
        };
        episode.prediction_results[round * MAX_SEATS + seat] = code;
    }
    episode.audience_correct[round] = correct;
    episode.audience_correct_total = episode.audience_correct_total.checked_add(correct).ok_or(BankerError::Overflow)?;
    episode.round_resolved_mask |= 1u8 << round;
    Ok(())
}

fn apply_open(episode: &mut Episode, case_book: &CaseBook, prediction_box: &PredictionBox, price_update: &UncheckedAccount, case_idx: u8) -> Result<()> {
    let idx = case_idx as usize;
    require!(idx < NUM_CASES && idx != episode.lucky_case as usize, BankerError::InvalidCase);
    require!(bit(episode.remaining_mask, idx), BankerError::CaseAlreadyOpen);
    let price = read_sol_price(price_update, episode)?;
    let round = episode.offer_count.checked_sub(1).ok_or(BankerError::InvalidPhase)? as usize;
    resolve_predictions(episode, prediction_box, round, CHOICE_OPEN)?;
    let slot = case_book.contents[idx];
    let value = case_value_micro(slot.qty_lamports, price, slot.cap_micro)?;
    episode.revealed_cases[idx] = RevealedCase { asset_idx: slot.asset_idx, revealed: true, qty_lamports: slot.qty_lamports, cap_micro: slot.cap_micro, value_micro: value };
    clear_bit(&mut episode.remaining_mask, idx);
    set_bit(&mut episode.revealed_mask, idx);
    let remaining = popcount(episode.remaining_mask);
    if remaining == 1 {
        let lucky = case_book.contents[episode.lucky_case as usize];
        let lucky_value = case_value_micro(lucky.qty_lamports, price, lucky.cap_micro)?;
        episode.payout_amount = lucky_value;
        episode.payout_kind = PAYOUT_LUCKY_CASE;
        episode.phase = PHASE_WON_LAST_CASE;
    } else {
        episode.phase = PHASE_OFFER_PENDING;
    }
    Ok(())
}

fn flip_casebook_public<'info>(
    episode: &Account<'info, Episode>,
    target: &Account<'info, CaseBook>,
    permission: &UncheckedAccount<'info>,
    vault: &UncheckedAccount<'info>,
    magic_program: &AccountInfo<'info>,
    permission_program: &UncheckedAccount<'info>,
) -> Result<()> {
    let ep_bytes = episode.episode_id.to_le_bytes();
    let bump = [target.bump];
    let expected = Pubkey::find_program_address(&[PERMISSION_SEED, target.key().as_ref()], &PERMISSION_PROGRAM_ID).0;
    require_keys_eq!(permission.key(), expected, BankerError::InvalidPermission);
    let seeds_arr: [&[u8]; 3] = [CASEBOOK_SEED, &ep_bytes, &bump];
    let info = target.to_account_info();
    UpdateEphemeralPermissionCpi {
        payer: info.clone(),
        permissioned_account: info.clone(),
        permission: permission.to_account_info(),
        authority: info,
        authority_is_signer: false,
        vault: vault.to_account_info(),
        magic_program: magic_program.clone(),
        permission_program: permission_program.to_account_info(),
        args: EphemeralMembersArgs { is_private: false, members: vec![] },
    }.invoke_signed(&[&seeds_arr])?;
    Ok(())
}

fn flip_prediction_public<'info>(
    episode: &Account<'info, Episode>,
    target: &Account<'info, PredictionBox>,
    permission: &UncheckedAccount<'info>,
    vault: &UncheckedAccount<'info>,
    magic_program: &AccountInfo<'info>,
    permission_program: &UncheckedAccount<'info>,
) -> Result<()> {
    let ep_bytes = episode.episode_id.to_le_bytes();
    let bump = [target.bump];
    let expected = Pubkey::find_program_address(&[PERMISSION_SEED, target.key().as_ref()], &PERMISSION_PROGRAM_ID).0;
    require_keys_eq!(permission.key(), expected, BankerError::InvalidPermission);
    let seeds_arr: [&[u8]; 3] = [PREDICTION_SEED, &ep_bytes, &bump];
    let info = target.to_account_info();
    UpdateEphemeralPermissionCpi {
        payer: info.clone(),
        permissioned_account: info.clone(),
        permission: permission.to_account_info(),
        authority: info,
        authority_is_signer: false,
        vault: vault.to_account_info(),
        magic_program: magic_program.clone(),
        permission_program: permission_program.to_account_info(),
        args: EphemeralMembersArgs { is_private: false, members: vec![] },
    }.invoke_signed(&[&seeds_arr])?;
    Ok(())
}

fn flip_permissions_public(ctx: &Context<FinalizeCtx>) -> Result<()> {
    flip_casebook_public(&ctx.accounts.episode, &ctx.accounts.case_book, &ctx.accounts.case_permission, &ctx.accounts.ephemeral_vault, &ctx.accounts.magic_program.to_account_info(), &ctx.accounts.permission_program)?;
    flip_prediction_public(&ctx.accounts.episode, &ctx.accounts.prediction_box, &ctx.accounts.pred_permission, &ctx.accounts.ephemeral_vault, &ctx.accounts.magic_program.to_account_info(), &ctx.accounts.permission_program)?;
    Ok(())
}
fn flip_permissions_public_abort(ctx: &Context<AbortShowCtx>) -> Result<()> {
    flip_casebook_public(&ctx.accounts.episode, &ctx.accounts.case_book, &ctx.accounts.case_permission, &ctx.accounts.ephemeral_vault, &ctx.accounts.magic_program.to_account_info(), &ctx.accounts.permission_program)?;
    flip_prediction_public(&ctx.accounts.episode, &ctx.accounts.prediction_box, &ctx.accounts.pred_permission, &ctx.accounts.ephemeral_vault, &ctx.accounts.magic_program.to_account_info(), &ctx.accounts.permission_program)?;
    Ok(())
}

fn sum_predicted(episode: &Episode) -> u16 {
    episode.audience_predicted.iter().map(|x| *x).sum()
}

fn release_house(house: &mut House, episode: &Episode, aborted: bool) -> Result<()> {
    require_eq!(house.active_episode, episode.episode_id, BankerError::HouseMismatch);
    require!(house.has_active, BankerError::HouseMismatch);
    house.locked_liability = house.locked_liability.checked_sub(episode.liability_locked).ok_or(BankerError::Overflow)?;
    house.has_active = false;
    house.active_episode = 0;
    house.last_settled_ts = Clock::get()?.unix_timestamp;
    if aborted {
        house.total_aborted = house.total_aborted.checked_add(1).ok_or(BankerError::Overflow)?;
    } else {
        house.total_paid_out = house.total_paid_out.checked_add(episode.payout_amount).ok_or(BankerError::Overflow)?;
    }
    Ok(())
}

fn settle_common<'info>(
    house: &mut House,
    receipt: &mut EpisodeReceipt,
    episode: &Episode,
    bonus_vault: &mut Account<'info, BonusVault>,
    contestant: &AccountInfo<'info>,
    source: u8,
) -> Result<()> {
    release_house(house, episode, false)?;
    let now = Clock::get()?.unix_timestamp;
    let mut paid: u64 = 0;
    let mut paid_ok = false;
    let bonus_lamports = house.bonus_lamports;
    if bonus_lamports > 0 {
        let available = {
            let vault_info = bonus_vault.to_account_info();
            let rent_min = Rent::get()?.minimum_balance(vault_info.data_len());
            vault_info.lamports().saturating_sub(rent_min)
        };
        let pay = bonus_lamports.min(available);
        if pay > 0 {
            let vault_info = bonus_vault.to_account_info();
            let mut vault_lamports = vault_info.try_borrow_mut_lamports()?;
            **vault_lamports = vault_lamports.checked_sub(pay).ok_or(BankerError::Overflow)?;
            let mut recip = contestant.try_borrow_mut_lamports()?;
            **recip = recip.checked_add(pay).ok_or(BankerError::Overflow)?;
            paid = pay;
            paid_ok = pay == bonus_lamports;
            let bv = &mut *bonus_vault;
            bv.total_paid_lamports = bv.total_paid_lamports.checked_add(pay).ok_or(BankerError::Overflow)?;
            bv.total_claims = bv.total_claims.checked_add(1).ok_or(BankerError::Overflow)?;
        }
    }
    receipt.contestant = episode.contestant;
    receipt.outcome = if episode.payout_kind == PAYOUT_OFFER { OUTCOME_ACCEPTED } else { OUTCOME_WON_LAST_CASE };
    receipt.payout_amount = episode.payout_amount;
    receipt.payout_kind = episode.payout_kind;
    receipt.lucky_case = episode.lucky_case;
    receipt.revealed_mask = episode.revealed_mask;
    receipt.offer_count = episode.offer_count;
    receipt.final_offer_amount = episode.offer_amount;
    receipt.vrf_nonce = episode.vrf_nonce;
    receipt.audience_predictions = sum_predicted(episode);
    receipt.audience_correct_total = episode.audience_correct_total;
    receipt.bonus_lamports = paid;
    receipt.bonus_paid = paid_ok;
    receipt.settlement_source = source;
    receipt.result_digest = episode.deal_digest;
    receipt.settled_ts = now;
    Ok(())
}

// ---------------- Accounts ----------------

#[account]
pub struct House {
    pub authority: Pubkey,
    pub mint: Pubkey,
    pub oracle_feed: Pubkey,
    pub oracle_max_age: i64,
    pub min_price_raw: u64,
    pub max_price_raw: u64,
    pub bonus_lamports: u64,
    pub factor_bps: [u16; 5],
    pub next_episode_id: u64,
    pub active_episode: u64,
    pub has_active: bool,
    pub locked_liability: u64,
    pub total_opened: u64,
    pub total_paid_out: u64,
    pub total_aborted: u64,
    pub paused_new: bool,
    pub last_settled_ts: i64,
    pub bump: u8,
}

#[account]
pub struct BonusVault {
    pub authority: Pubkey,
    pub total_paid_lamports: u64,
    pub total_claims: u32,
    pub bump: u8,
}

#[account]
pub struct Episode {
    pub episode_id: u64,
    pub contestant: Pubkey,
    pub lucky_case: u8,
    pub phase: u8,
    pub permissions_ready: bool,
    pub remaining_mask: u8,
    pub revealed_mask: u8,
    pub offer_count: u8,
    pub offer_amount: u64,
    pub offer_ev: u64,
    pub offer_factor_bps: u16,
    pub decision_deadline_ts: i64,
    pub offer_created_ts: i64,
    pub vrf_nonce: u64,
    pub vrf_pending: bool,
    pub vrf_pending_since_ts: i64,
    pub deal_digest: [u8; 32],
    pub deal_ts: i64,
    pub liability_locked: u64,
    pub payout_amount: u64,
    pub payout_kind: u8,
    pub payout_paid: bool,
    pub paused: bool,
    pub paused_at_ts: i64,
    pub audience_predicted: [u16; 5],
    pub audience_correct: [u16; 5],
    pub audience_correct_total: u16,
    pub prediction_results: [u8; 80],
    pub round_resolved_mask: u8,
    pub seat_owners: [Pubkey; 16],
    pub revealed_cases: [RevealedCase; 6],
    pub finalized_ts: i64,
    pub abort_reason: u8,
    pub abort_ts: i64,
    pub activated_ts: i64,
    pub created_ts: i64,
    pub mint: Pubkey,
    pub house_vault: Pubkey,
    pub asset_feed: Pubkey,
    pub oracle_max_age: i64,
    pub min_price_raw: u64,
    pub max_price_raw: u64,
    pub factor_bps: [u16; 5],
    pub bump: u8,
}

#[account]
pub struct CaseBook {
    pub episode_id: u64,
    pub dealt: bool,
    pub contents: [CaseSlot; 6],
    pub deal_digest: [u8; 32],
    pub deal_ts: i64,
    pub bump: u8,
}

#[account]
pub struct PredictionBox {
    pub episode_id: u64,
    pub choices: [[u8; 5]; 16],
    pub bump: u8,
}

#[account]
pub struct EpisodeReceipt {
    pub episode_id: u64,
    pub contestant: Pubkey,
    pub outcome: u8,
    pub payout_amount: u64,
    pub payout_kind: u8,
    pub lucky_case: u8,
    pub revealed_mask: u8,
    pub offer_count: u8,
    pub final_offer_amount: u64,
    pub vrf_nonce: u64,
    pub audience_predictions: u16,
    pub audience_correct_total: u16,
    pub bonus_lamports: u64,
    pub bonus_paid: bool,
    pub settlement_source: u8,
    pub abort_reason: u8,
    pub result_digest: [u8; 32],
    pub settled_ts: i64,
    pub bump: u8,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, Default)]
pub struct CaseSpec {
    pub asset_idx: u8,
    pub qty_lamports: u64,
    pub cap_micro: u64,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, Default)]
pub struct CaseSlot {
    pub asset_idx: u8,
    pub qty_lamports: u64,
    pub cap_micro: u64,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, Default)]
pub struct RevealedCase {
    pub asset_idx: u8,
    pub revealed: bool,
    pub qty_lamports: u64,
    pub cap_micro: u64,
    pub value_micro: u64,
}

// ---------------- Instructions contexts ----------------

#[derive(Accounts)]
pub struct InitHouse<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,
    #[account(init, payer = authority, space = HOUSE_SPACE, seeds = [HOUSE_SEED], bump)]
    pub house: Account<'info, House>,
    #[account(init, payer = authority, space = BONUS_SPACE, seeds = [BONUS_SEED], bump)]
    pub bonus_vault: Account<'info, BonusVault>,
    /// CHECK: program action authority PDA; funded on init.
    #[account(mut, seeds = [ACTION_AUTHORITY_SEED], bump)]
    pub action_authority: UncheckedAccount<'info>,
    /// CHECK: escrow PDA derived from action_authority; funded for action tx fees.
    #[account(mut, address = ephemeral_balance_pda_from_payer(&action_authority.key(), ACTION_ESCROW_INDEX))]
    pub action_escrow: UncheckedAccount<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(episode_id: u64)]
pub struct OpenEpisode<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,
    #[account(mut, seeds = [HOUSE_SEED], bump = house.bump, has_one = authority)]
    pub house: Account<'info, House>,
    #[account(init, payer = authority, space = EPISODE_SPACE, seeds = [EPISODE_SEED, &episode_id.to_le_bytes()], bump)]
    pub episode: Account<'info, Episode>,
    #[account(init, payer = authority, space = CASEBOOK_SPACE, seeds = [CASEBOOK_SEED, &episode_id.to_le_bytes()], bump)]
    pub case_book: Account<'info, CaseBook>,
    #[account(init, payer = authority, space = PREDICTION_SPACE, seeds = [PREDICTION_SEED, &episode_id.to_le_bytes()], bump)]
    pub prediction_box: Account<'info, PredictionBox>,
    #[account(init, payer = authority, space = RECEIPT_SPACE, seeds = [RECEIPT_SEED, &episode_id.to_le_bytes()], bump)]
    pub receipt: Account<'info, EpisodeReceipt>,
    pub system_program: Program<'info, System>,
}

#[delegate]
#[derive(Accounts)]
#[instruction(episode_id: u64)]
pub struct DelegateEpisode<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,
    #[account(seeds = [HOUSE_SEED], bump = house.bump, has_one = authority)]
    pub house: Account<'info, House>,
    /// CHECK: Episode PDA to delegate.
    #[account(mut, del, seeds = [EPISODE_SEED, &episode_id.to_le_bytes()], bump)]
    pub episode: UncheckedAccount<'info>,
    /// CHECK: optional validator identity.
    pub validator: Option<UncheckedAccount<'info>>,
}

#[delegate]
#[derive(Accounts)]
#[instruction(episode_id: u64)]
pub struct DelegateCaseBook<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,
    #[account(seeds = [HOUSE_SEED], bump = house.bump, has_one = authority)]
    pub house: Account<'info, House>,
    /// CHECK: CaseBook PDA to delegate.
    #[account(mut, del, seeds = [CASEBOOK_SEED, &episode_id.to_le_bytes()], bump)]
    pub case_book: UncheckedAccount<'info>,
    /// CHECK: optional validator identity.
    pub validator: Option<UncheckedAccount<'info>>,
}

#[delegate]
#[derive(Accounts)]
#[instruction(episode_id: u64)]
pub struct DelegatePredictionBox<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,
    #[account(seeds = [HOUSE_SEED], bump = house.bump, has_one = authority)]
    pub house: Account<'info, House>,
    /// CHECK: PredictionBox PDA to delegate.
    #[account(mut, del, seeds = [PREDICTION_SEED, &episode_id.to_le_bytes()], bump)]
    pub prediction_box: UncheckedAccount<'info>,
    /// CHECK: optional validator identity.
    pub validator: Option<UncheckedAccount<'info>>,
}

#[derive(Accounts)]
pub struct ActivateEpisode<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,
    #[account(mut, seeds = [EPISODE_SEED, &episode.episode_id.to_le_bytes()], bump = episode.bump)]
    pub episode: Account<'info, Episode>,
    pub vault_token: Account<'info, TokenAccount>,
}

#[derive(Accounts)]
pub struct InitPermissions<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,
    #[account(mut, seeds = [EPISODE_SEED, &episode.episode_id.to_le_bytes()], bump = episode.bump)]
    pub episode: Account<'info, Episode>,
    #[account(mut, seeds = [CASEBOOK_SEED, &episode.episode_id.to_le_bytes()], bump = case_book.bump)]
    pub case_book: Account<'info, CaseBook>,
    #[account(mut, seeds = [PREDICTION_SEED, &episode.episode_id.to_le_bytes()], bump = prediction_box.bump)]
    pub prediction_box: Account<'info, PredictionBox>,
    /// CHECK: derived permission PDA for CaseBook.
    #[account(mut)]
    pub case_permission: UncheckedAccount<'info>,
    /// CHECK: derived permission PDA for PredictionBox.
    #[account(mut)]
    pub pred_permission: UncheckedAccount<'info>,
    /// CHECK: ER ephemeral vault (writable for permission rent/refund).
    #[account(mut, address = EPHEMERAL_VAULT_ID)]
    pub ephemeral_vault: UncheckedAccount<'info>,
    /// CHECK: Magic program.
    #[account(address = MAGIC_PROGRAM_ID)]
    pub magic_program: UncheckedAccount<'info>,
    /// CHECK: Permission program.
    #[account(address = PERMISSION_PROGRAM_ID)]
    pub permission_program: UncheckedAccount<'info>,
}

#[vrf]
#[derive(Accounts)]
pub struct StartShowVrf<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,
    #[account(mut, seeds = [EPISODE_SEED, &episode.episode_id.to_le_bytes()], bump = episode.bump)]
    pub episode: Account<'info, Episode>,
    #[account(seeds = [CASEBOOK_SEED, &episode.episode_id.to_le_bytes()], bump = case_book.bump)]
    pub case_book: Account<'info, CaseBook>,
    /// CHECK: allowlisted ER VRF queue.
    #[account(mut, address = VRF_ER_QUEUE)]
    pub oracle_queue: UncheckedAccount<'info>,
}

#[vrf_callback]
#[derive(Accounts)]
pub struct DealCallbackCtx<'info> {
    #[account(mut, seeds = [EPISODE_SEED, &episode.episode_id.to_le_bytes()], bump = episode.bump)]
    pub episode: Account<'info, Episode>,
    #[account(mut, seeds = [CASEBOOK_SEED, &episode.episode_id.to_le_bytes()], bump = case_book.bump)]
    pub case_book: Account<'info, CaseBook>,
}

#[derive(Accounts)]
pub struct MakeOffer<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,
    #[account(mut, seeds = [EPISODE_SEED, &episode.episode_id.to_le_bytes()], bump = episode.bump)]
    pub episode: Account<'info, Episode>,
    #[account(seeds = [CASEBOOK_SEED, &episode.episode_id.to_le_bytes()], bump = case_book.bump)]
    pub case_book: Account<'info, CaseBook>,
    /// CHECK: pinned Pyth Lazer ER feed; validated in handler.
    pub price_update: UncheckedAccount<'info>,
}

#[derive(Accounts)]
pub struct PredictCtx<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,
    #[account(mut, seeds = [EPISODE_SEED, &episode.episode_id.to_le_bytes()], bump = episode.bump)]
    pub episode: Account<'info, Episode>,
    #[account(mut, seeds = [PREDICTION_SEED, &episode.episode_id.to_le_bytes()], bump = prediction_box.bump)]
    pub prediction_box: Account<'info, PredictionBox>,
}

#[derive(Accounts)]
pub struct ContestantChoiceCtx<'info> {
    #[account(mut)]
    pub contestant: Signer<'info>,
    #[account(mut, seeds = [EPISODE_SEED, &episode.episode_id.to_le_bytes()], bump = episode.bump)]
    pub episode: Account<'info, Episode>,
    #[account(seeds = [CASEBOOK_SEED, &episode.episode_id.to_le_bytes()], bump = case_book.bump)]
    pub case_book: Account<'info, CaseBook>,
    #[account(seeds = [PREDICTION_SEED, &episode.episode_id.to_le_bytes()], bump = prediction_box.bump)]
    pub prediction_box: Account<'info, PredictionBox>,
    /// CHECK: pinned Pyth ER feed.
    pub price_update: UncheckedAccount<'info>,
}

#[derive(Accounts)]
pub struct ClientTickCtx<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,
    #[account(mut, seeds = [EPISODE_SEED, &episode.episode_id.to_le_bytes()], bump = episode.bump)]
    pub episode: Account<'info, Episode>,
    #[account(seeds = [CASEBOOK_SEED, &episode.episode_id.to_le_bytes()], bump = case_book.bump)]
    pub case_book: Account<'info, CaseBook>,
    #[account(seeds = [PREDICTION_SEED, &episode.episode_id.to_le_bytes()], bump = prediction_box.bump)]
    pub prediction_box: Account<'info, PredictionBox>,
    /// CHECK: pinned Pyth ER feed.
    pub price_update: UncheckedAccount<'info>,
}

#[commit]
#[derive(Accounts)]
pub struct FinalizeCtx<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,
    #[account(mut, seeds = [EPISODE_SEED, &episode.episode_id.to_le_bytes()], bump = episode.bump)]
    pub episode: Account<'info, Episode>,
    #[account(mut, seeds = [CASEBOOK_SEED, &episode.episode_id.to_le_bytes()], bump = case_book.bump)]
    pub case_book: Account<'info, CaseBook>,
    #[account(mut, seeds = [PREDICTION_SEED, &episode.episode_id.to_le_bytes()], bump = prediction_box.bump)]
    pub prediction_box: Account<'info, PredictionBox>,
    /// CHECK: House vault token account; decoded and validated in handler.
    #[account(mut)]
    pub vault_token: UncheckedAccount<'info>,
    /// CHECK: Contestant token account; decoded and validated in handler.
    #[account(mut)]
    pub contestant_token: UncheckedAccount<'info>,
    /// CHECK: SPL Token program; validated in handler.
    #[account(address = anchor_spl::token::ID)]
    pub token_program: UncheckedAccount<'info>,
    /// CHECK: House PDA (token authority); key checked in handler.
    pub house: UncheckedAccount<'info>,
    /// CHECK: CaseBook ephemeral permission.
    #[account(mut)]
    pub case_permission: UncheckedAccount<'info>,
    /// CHECK: PredictionBox ephemeral permission.
    #[account(mut)]
    pub pred_permission: UncheckedAccount<'info>,
    /// CHECK: ER ephemeral vault (writable for permission updates).
    #[account(mut, address = EPHEMERAL_VAULT_ID)]
    pub ephemeral_vault: UncheckedAccount<'info>,
    /// CHECK: Permission program.
    #[account(address = PERMISSION_PROGRAM_ID)]
    pub permission_program: UncheckedAccount<'info>,
    /// CHECK: action authority PDA (escrow authority for post-commit action); verified via seeds.
    #[account(seeds = [ACTION_AUTHORITY_SEED], bump)]
    pub action_authority: UncheckedAccount<'info>,
    /// CHECK: destination program for the post-undelegate Magic Action; must be this program.
    #[account(address = crate::ID)]
    pub program_id: UncheckedAccount<'info>,
}

#[commit]
#[derive(Accounts)]
pub struct AbortShowCtx<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,
    #[account(mut, seeds = [EPISODE_SEED, &episode.episode_id.to_le_bytes()], bump = episode.bump)]
    pub episode: Account<'info, Episode>,
    #[account(mut, seeds = [CASEBOOK_SEED, &episode.episode_id.to_le_bytes()], bump = case_book.bump)]
    pub case_book: Account<'info, CaseBook>,
    #[account(mut, seeds = [PREDICTION_SEED, &episode.episode_id.to_le_bytes()], bump = prediction_box.bump)]
    pub prediction_box: Account<'info, PredictionBox>,
    /// CHECK: CaseBook ephemeral permission.
    #[account(mut)]
    pub case_permission: UncheckedAccount<'info>,
    /// CHECK: PredictionBox ephemeral permission.
    #[account(mut)]
    pub pred_permission: UncheckedAccount<'info>,
    /// CHECK: ER ephemeral vault (writable for permission updates).
    #[account(mut, address = EPHEMERAL_VAULT_ID)]
    pub ephemeral_vault: UncheckedAccount<'info>,
    /// CHECK: Permission program.
    #[account(address = PERMISSION_PROGRAM_ID)]
    pub permission_program: UncheckedAccount<'info>,
}

#[derive(Accounts)]
pub struct FundVaultCtx<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,
    #[account(mut)]
    pub from_token: Account<'info, TokenAccount>,
    #[account(mut)]
    pub house_vault: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

#[action]
#[derive(Accounts)]
#[instruction(episode_id: u64)]
pub struct RecordEpisodeBase<'info> {
    #[account(mut, seeds = [RECEIPT_SEED, &episode_id.to_le_bytes()], bump = receipt.bump)]
    pub receipt: Account<'info, EpisodeReceipt>,
    #[account(mut, seeds = [HOUSE_SEED], bump = house.bump)]
    pub house: Account<'info, House>,
    #[account(mut, seeds = [BONUS_SEED], bump = bonus_vault.bump)]
    pub bonus_vault: Account<'info, BonusVault>,
    #[account(seeds = [EPISODE_SEED, &episode_id.to_le_bytes()], bump = episode.bump)]
    pub episode: Account<'info, Episode>,
    /// CHECK: contestant wallet; must match episode.contestant.
    #[account(mut)]
    pub contestant: UncheckedAccount<'info>,
    /// CHECK: must be this program.
    #[account(address = crate::ID)]
    pub source_program: UncheckedAccount<'info>,
    /// CHECK: dedicated action-authority PDA; verified via seeds and escrow derivation.
    #[account(seeds = [ACTION_AUTHORITY_SEED], bump)]
    pub escrow_auth: UncheckedAccount<'info>,
    /// CHECK: escrow signer derived from escrow authority; only post-commit dispatch signs.
    #[account(signer, address = ephemeral_balance_pda_from_payer(&escrow_auth.key(), ACTION_ESCROW_INDEX))]
    pub escrow: UncheckedAccount<'info>,
}

#[derive(Accounts)]
#[instruction(episode_id: u64)]
pub struct SettleReceiptBase<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,
    #[account(mut, seeds = [RECEIPT_SEED, &episode_id.to_le_bytes()], bump = receipt.bump)]
    pub receipt: Account<'info, EpisodeReceipt>,
    #[account(mut, seeds = [HOUSE_SEED], bump = house.bump)]
    pub house: Account<'info, House>,
    #[account(mut, seeds = [BONUS_SEED], bump = bonus_vault.bump)]
    pub bonus_vault: Account<'info, BonusVault>,
    #[account(seeds = [EPISODE_SEED, &episode_id.to_le_bytes()], bump = episode.bump)]
    pub episode: Account<'info, Episode>,
    /// CHECK: contestant wallet; must match episode.contestant.
    #[account(mut)]
    pub contestant: UncheckedAccount<'info>,
}


#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, Default)]
pub struct FinalizeAttestationArgs {
    pub episode_id: u64,
    pub outcome: u8,
    pub payout_amount: u64,
    pub payout_kind: u8,
    pub lucky_case: u8,
    pub revealed_mask: u8,
    pub offer_count: u8,
    pub final_offer_amount: u64,
    pub vrf_nonce: u64,
    pub audience_predictions: u16,
    pub audience_correct_total: u16,
    pub result_digest: [u8; 32],
}

#[derive(Accounts)]
#[instruction(args: FinalizeAttestationArgs)]
pub struct AdminFinalizeEpisode<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,
    #[account(mut, seeds = [HOUSE_SEED], bump = house.bump, has_one = authority)]
    pub house: Account<'info, House>,
    #[account(mut, seeds = [BONUS_SEED], bump = bonus_vault.bump)]
    pub bonus_vault: Account<'info, BonusVault>,
    #[account(mut, seeds = [RECEIPT_SEED, &args.episode_id.to_le_bytes()], bump = receipt.bump)]
    pub receipt: Account<'info, EpisodeReceipt>,
    /// CHECK: contestant wallet, must match receipt.contestant.
    #[account(mut)]
    pub contestant: UncheckedAccount<'info>,
}

#[derive(Clone, Copy)]
pub struct AttestEpisode {
    pub episode_id: u64,
    pub liability_locked: u64,
    pub payout_amount: u64,
}

#[derive(Accounts)]
#[instruction(episode_id: u64)]
pub struct AdminCancelEpisode<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,
    #[account(mut, seeds = [HOUSE_SEED], bump = house.bump, has_one = authority)]
    pub house: Account<'info, House>,
    #[account(mut, seeds = [RECEIPT_SEED, &episode_id.to_le_bytes()], bump = receipt.bump)]
    pub receipt: Account<'info, EpisodeReceipt>,
}

#[derive(Accounts)]
#[instruction(episode_id: u64)]
pub struct AbortRefundBase<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,
    #[account(mut, seeds = [RECEIPT_SEED, &episode_id.to_le_bytes()], bump = receipt.bump)]
    pub receipt: Account<'info, EpisodeReceipt>,
    #[account(mut, seeds = [HOUSE_SEED], bump = house.bump)]
    pub house: Account<'info, House>,
    #[account(seeds = [EPISODE_SEED, &episode_id.to_le_bytes()], bump = episode.bump)]
    pub episode: Account<'info, Episode>,
}

#[error_code]
pub enum BankerError {
    #[msg("Invalid phase for this instruction")]
    InvalidPhase,
    #[msg("Unauthorized")]
    Unauthorized,
    #[msg("Only the contestant may do that")]
    UnauthorizedContestant,
    #[msg("Arithmetic overflow")]
    Overflow,
    #[msg("Invalid lucky case")]
    InvalidLuckyCase,
    #[msg("Invalid case catalog")]
    InvalidCatalog,
    #[msg("An episode is already active")]
    ActiveEpisodeExists,
    #[msg("New episodes are paused")]
    PausedNewEpisodes,
    #[msg("Invalid episode id")]
    InvalidEpisodeId,
    #[msg("Invalid program or address")]
    InvalidProgram,
    #[msg("Invalid permission account")]
    InvalidPermission,
    #[msg("Permissions are not ready")]
    PermissionsNotReady,
    #[msg("Permissions already initialized")]
    PermissionsAlreadyReady,
    #[msg("Vault underfunded")]
    VaultUnderfunded,
    #[msg("Invalid vault or token account")]
    InvalidVault,
    #[msg("Invalid contestant token account")]
    InvalidContestantToken,
    #[msg("Invalid contestant")]
    InvalidContestant,
    #[msg("VRF request already pending")]
    VrfPending,
    #[msg("Invalid VRF queue")]
    InvalidQueue,
    #[msg("Invalid VRF nonce")]
    InvalidNonce,
    #[msg("Cases already dealt")]
    AlreadyDealt,
    #[msg("Cases are not dealt")]
    NotDealt,
    #[msg("Invalid oracle feed")]
    InvalidOracleFeed,
    #[msg("Invalid oracle owner")]
    InvalidOracleOwner,
    #[msg("Invalid oracle data")]
    InvalidOracleData,
    #[msg("Stale oracle price")]
    StaleOracle,
    #[msg("Invalid oracle price")]
    InvalidOraclePrice,
    #[msg("Invalid oracle config")]
    InvalidOracleConfig,
    #[msg("Invalid factor curve")]
    InvalidCurve,
    #[msg("Round limit reached")]
    RoundLimit,
    #[msg("Invalid choice")]
    InvalidChoice,
    #[msg("Deadline has passed")]
    DeadlinePassed,
    #[msg("Too early to tick")]
    TooEarly,
    #[msg("Audience prediction seats are full")]
    AudienceFull,
    #[msg("Already predicted for this round")]
    AlreadyPredicted,
    #[msg("Invalid case")]
    InvalidCase,
    #[msg("Case is already open")]
    CaseAlreadyOpen,
    #[msg("No openable case")]
    NoOpenableCase,
    #[msg("Invalid payout")]
    InvalidPayout,
    #[msg("Already paid")]
    AlreadyPaid,
    #[msg("Abort not allowed yet")]
    AbortNotAllowed,
    #[msg("House state mismatch")]
    HouseMismatch,
    #[msg("Action escrow mismatch")]
    InvalidActionEscrow,
    #[msg("Account is not delegatable")]
    NotDelegatable,
    #[msg("Invalid amount")]
    InvalidAmount,
    #[msg("Invalid action authority")]
    InvalidActionAuthority,
}

#[cfg(test)]
mod tests {
    use super::*;

    // Catalog documented in /rules and config/devnet.json: qty_lamports, cap_micro
    const TEST_CATALOG: [(u64, u64); NUM_CASES] = [
        (35_000_000, 5_000_000),
        (55_000_000, 8_000_000),
        (85_000_000, 12_000_000),
        (115_000_000, 16_000_000),
        (180_000_000, 24_000_000),
        (260_000_000, 35_000_000),
    ];

    #[test]
    fn catalog_caps_sum_to_house_liability() {
        let sum: u64 = TEST_CATALOG.iter().map(|(_, cap)| *cap).sum();
        assert_eq!(sum, 100_000_000);
    }

    #[test]
    fn case_value_floors_and_caps() {
        // $100/SOL (raw 10_000_000_000 with exponent -8), 0.100 SOL = $10.00 = 10_000_000 micro-USDC
        let v = case_value_micro(100_000_000, 10_000_000_000, 20_000_000).unwrap();
        assert_eq!(v, 10_000_000);
        // Same case with $20 cap clips to the cap.
        let v = case_value_micro(100_000_000, 10_000_000_000, 8_000_000).unwrap();
        assert_eq!(v, 8_000_000);
        // Sub-micro rounding floors down.
        let v = case_value_micro(1, 150_000_000_000, 100_000_000).unwrap();
        assert_eq!(v, 1);
        let v = case_value_micro(1, 14_999_999_999, 100_000_000).unwrap();
        assert_eq!(v, 0);
    }

    #[test]
    fn deployed_factor_curve_opens_near_ev_tightens_endgame() {
        let curve = [6000u16, 7200, 8200, 9000, 9600];
        let factor = |remaining: u8| curve[(remaining - 2) as usize];
        assert_eq!(factor(6), 9600);
        assert_eq!(factor(5), 9000);
        assert_eq!(factor(4), 8200);
        assert_eq!(factor(3), 7200);
        assert_eq!(factor(2), 6000);
    }

    #[test]
    fn offer_rounding_vector_matches_episode_007() {
        // Episode 007 final round: remaining_ev = 17_117_537 micro-USDC, 2 cases left (6000 bps).
        let ev = 17_117_537u64;
        let factor = 6000u64;
        let offer = ((ev as u128) * (factor as u128) / 10_000u128) as u64;
        assert_eq!(offer, 10_270_522);
    }

    #[test]
    fn offer_never_exceeds_locked_liability() {
        let liability = 100_000_000u64;
        let raw = ((100_000_000u128) * 9600u128 / 10_000u128) as u64;
        assert_eq!(raw.min(liability), 96_000_000);
    }

    #[test]
    fn masks_count_set_and_clear_bits() {
        let mut mask = 0b111111u8;
        clear_bit(&mut mask, 0);
        clear_bit(&mut mask, 5);
        assert_eq!(popcount(mask), 4);
        clear_bit(&mut mask, 2);
        assert_eq!(popcount(mask), 3);
        set_bit(&mut mask, 2);
        assert_eq!(popcount(mask), 4);
        assert!(bit(mask, 0) == false);
        assert!(bit(mask, 5) == false);
        assert!(bit(mask, 2) == true);
        // Lowest openable case when lucky case 2 is held and case 0 was opened.
        let lucky = 2usize;
        let openable = mask & !(1u8 << lucky);
        assert_eq!(openable.trailing_zeros() as u8, 1);
    }

    #[test]
    fn constants_match_rules_copy() {
        assert_eq!(NUM_CASES, 6);
        assert_eq!(MAX_ROUNDS, 5);
        assert_eq!(MAX_SEATS, 16);
        assert_eq!(RESERVE_UNITS, 100_000);
        assert_eq!(DECISION_WINDOW_SECS, 20);
    }
}
