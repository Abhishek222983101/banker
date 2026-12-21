use anchor_lang::prelude::*;

declare_id!("HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX");

#[program]
pub mod banker {
    use super::*;
    pub fn hello(ctx: Context<Hello>) -> Result<()> {
        ctx.accounts.episode.phase = 1;
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Hello<'info> {
    #[account(mut)]
    pub episode: Account<'info, Episode>,
}

#[account]
pub struct Episode { pub phase: u8 }
