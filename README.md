<div align="center">

<a href="https://banker-web-beryl.vercel.app"><img src="docs/assets/banner.svg" alt="BANKER. Six cases. The Banker is the market." width="100%"></a>

<br>

**A live game show on Solana where the market plays the banker.**<br>
Pick a sealed case. Get an offer priced from the live SOL market. Take the money or open another case.

![proof checks](https://img.shields.io/badge/proof%20checks-74%20of%2074%20pass-0f7b4b?style=flat-square)
![MagicBlock](https://img.shields.io/badge/MagicBlock-9%20products%20in%20use-c39c4c?style=flat-square)
![network](https://img.shields.io/badge/network-Solana%20devnet-0b2b24?style=flat-square)
![wallet](https://img.shields.io/badge/wallet%20extension-not%20needed-0f7b4b?style=flat-square)
![event](https://img.shields.io/badge/Solana%20Blitz%20v11-Play%20the%20Market-0b2b24?style=flat-square)

[**▶ Play it**](https://banker-web-beryl.vercel.app/play) &nbsp;·&nbsp;
[**🎬 Watch the demo**](https://banker-web-beryl.vercel.app/demo/banker-demo.mp4) &nbsp;·&nbsp;
[**🧾 Proof wall**](https://banker-web-beryl.vercel.app/proofs) &nbsp;·&nbsp;
[**⚖️ Judge room**](https://banker-web-beryl.vercel.app/judges) &nbsp;·&nbsp;
[**🔎 Program on Explorer**](https://explorer.solana.com/address/HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX?cluster=devnet)

</div>

> **Judges, start here.** [MagicBlock proof](#magicblock-proof) shows every integration with a link. [Test it yourself](#test-it-yourself) takes about 3 minutes and needs no wallet.

<img src="docs/assets/divider.svg" width="100%" alt="">

## MagicBlock proof

Nine MagicBlock products do a real job in the show. Each row has something you can open.

| MagicBlock product | What it does in BANKER | Open the proof | Code |
|---|---|---|---|
| **Private Ephemeral Rollup (TEE)** | Runs the show in a place where the cases stay hidden | [Proof wall](https://banker-web-beryl.vercel.app/proofs#per) · [case book moved to the TEE](https://explorer.solana.com/tx/2UFxFVtW47iFKqpZz1bAKydzhL38cAKkg9ohhb7ahar2azpaygZRqkvm1UFWDmmZ5KY8KwqL3EabevZGzTjoQhHC?cluster=devnet) | [`delegate_case_book`](programs/banker/src/lib.rs#L230) |
| **Ephemeral Permissions** | An outsider who asks for the cases gets `null` | [Privacy test](https://banker-web-beryl.vercel.app/proofs#privacy) · [raw result](docs/evidence/web-flow-and-privacy.json) | [`init_permissions`](programs/banker/src/lib.rs#L266) |
| **VRF** | Shuffles the six prizes so nobody picks where they go | [Shuffle proof](https://banker-web-beryl.vercel.app/proofs#vrf-er) · [raw result](docs/evidence/e2e-core.json) | [`start_show`](programs/banker/src/lib.rs#L312) · [`deal_callback`](programs/banker/src/lib.rs#L351) |
| **Pricing Oracle** | Gives the Banker a live SOL price for every offer | [Price proof](https://banker-web-beryl.vercel.app/proofs#oracle) · [the rule](https://banker-web-beryl.vercel.app/rules#formula) | [`make_offer`](programs/banker/src/lib.rs#L379) |
| **Ephemeral Rollup** | Runs offers, guesses and moves with no gas fee for the player | [16 rollup signatures](docs/evidence/e2e-core.json) | [`predict`](programs/banker/src/lib.rs#L408) · [`contestant_choice`](programs/banker/src/lib.rs#L446) |
| **eSPL** | Pays the prize in test USDC, one time only | [Payout proof](https://banker-web-beryl.vercel.app/proofs#espl) · [episode 23](https://banker-web-beryl.vercel.app/episode/23) | [`finalize`](programs/banker/src/lib.rs#L479) |
| **Magic Actions** | Returns three accounts to Solana, saves the receipt and pays the bonus in one transaction | [**Episode 23 transaction**](https://explorer.solana.com/tx/53pRPmcRppmLzM8Tr3SpTc3hFi8SJAeEqyXmEmwkjHi2xuc4P6EcpooUycvwkGjoL77dkPSKxzZ2dpYZFVLx4nNe?cluster=devnet) · [episode 22](https://explorer.solana.com/tx/5mMnrr48Q8R3SVmbSCFtvCE34V2N7m2oLZzN7DHfcLyJ3jmAUjrqkG8EBe57GZJMWtP3EAFXrL6F37yKcjyYfoHL?cluster=devnet) · [episode 21](https://explorer.solana.com/tx/B6K1ngJywry2BVxRBLx7osFy2ywxAYMsoXDeR6qeKKDFi68DW39NSmbh4Zy1hUihQucpp29fdvfJYherArnMohu?cluster=devnet) | [`record_episode`](programs/banker/src/lib.rs#L632) |
| **Magic Router** | Finds the live rollup routes | [Live response](https://banker-web-beryl.vercel.app/api/router) | [`api/router`](apps/web/src/app/api/router) |
| **Payments API** | Checks the prize vault balance and where it is delegated | [Live response](https://banker-web-beryl.vercel.app/api/payments) | [`api/payments`](apps/web/src/app/api/payments) |

### The best single proof

<a href="https://explorer.solana.com/tx/53pRPmcRppmLzM8Tr3SpTc3hFi8SJAeEqyXmEmwkjHi2xuc4P6EcpooUycvwkGjoL77dkPSKxzZ2dpYZFVLx4nNe?cluster=devnet"><img src="docs/assets/demo-explorer.gif" alt="Solana Explorer showing the episode 23 transaction and its program logs" width="100%"></a>

Open the [episode 23 transaction](https://explorer.solana.com/tx/53pRPmcRppmLzM8Tr3SpTc3hFi8SJAeEqyXmEmwkjHi2xuc4P6EcpooUycvwkGjoL77dkPSKxzZ2dpYZFVLx4nNe?cluster=devnet) and scroll to the logs. You will see `ProcessUndelegation` three times, then `RecordEpisode`. That is the hidden show coming home from MagicBlock and writing its public receipt in one Solana transaction.

<img src="docs/assets/divider.svg" width="100%" alt="">

## Watch the demo

<a href="https://banker-web-beryl.vercel.app/demo/banker-demo.mp4"><img src="docs/assets/demo-film.gif" alt="Moments from the BANKER demo film. Click to watch it." width="100%"></a>

<p align="center"><a href="https://banker-web-beryl.vercel.app/demo/banker-demo.mp4"><b>▶ Watch the full demo, under 3 minutes</b></a><br><sub>It follows episode 23, a real show played on the live site.</sub></p>

## The story

| | |
|---|---|
| **The problem** | Game shows work because of a secret. On a public blockchain anyone can read the data, so the secret is gone before the show starts. If a company hides it on its own server, viewers have to trust that nobody changed the cases or made up the offer. |
| **The idea** | Make the market the banker. The offer comes from a live SOL price and a public rule, and the cases stay hidden from every player and viewer until the show ends. |
| **The solution** | MagicBlock shuffles and hides the cases, prices each offer, runs the show without gas for the player, pays the prize once and brings the result back to Solana for anyone to check. |
| **Who it is for** | Players who want a fast game, viewers who want to join in from their phone, and brands that want to fund a prize with a known maximum cost. |

<img src="docs/assets/divider.svg" width="100%" alt="">

## How it works

<img src="docs/assets/architecture.svg" alt="Animated architecture: a player joins, VRF shuffles, the case book is sealed, the oracle prices an offer, the audience guesses, the player decides, eSPL pays and a Magic Action writes the receipt on Solana" width="100%">

| Step | What happens | Where |
|:---:|---|---|
| 1 | The player takes a free seat and the payout limit is reserved | Solana |
| 2 | VRF shuffles six prizes into a sealed case book | MagicBlock |
| 3 | The live SOL price and the public rule create an offer | MagicBlock |
| 4 | Viewers lock a hidden guess: TAKE or OPEN | MagicBlock |
| 5 | The player takes the offer or opens a case. Opening leads to a new offer | MagicBlock |
| 6 | The prize is paid once and every case becomes public | MagicBlock |
| 7 | A Magic Action returns the accounts, saves the receipt and pays 0.05 devnet SOL | Solana |

If the player does nothing for 20 seconds, anyone can move the show forward with `client_tick`, so it cannot get stuck.

## See it move

<table>
<tr>
<td width="50%" valign="top"><a href="https://banker-web-beryl.vercel.app/play"><img src="docs/assets/demo-stage.gif" alt="Player view: a case is opened, a new offer of $34.85 arrives and is taken"></a><br><b>The player</b><br><sub>Case 2 opens, a new offer arrives and the player takes $34.85.</sub></td>
<td width="50%" valign="top"><a href="https://banker-web-beryl.vercel.app/#warmup"><img src="docs/assets/demo-warmup.gif" alt="Warm up game with six gold cases that flip open"></a><br><b>The warm up</b><br><sub>A free practice game on the home page. Three picks to find the top case.</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://banker-web-beryl.vercel.app/episode/23"><img src="docs/assets/demo-result.gif" alt="Result page for episode 23 with the payout and all six cases public"></a><br><b>The result</b><br><sub>Payout, all six cases and the receipt on one page.</sub></td>
<td width="50%" valign="top"><a href="https://banker-web-beryl.vercel.app/judges"><img src="docs/assets/demo-judges.gif" alt="Judge room with live MagicBlock checks"></a><br><b>The judge room</b><br><sub>Live Magic Router and Payments API checks.</sub></td>
</tr>
</table>

<p align="center"><img src="docs/assets/demo-audience.gif" alt="Audience phone view with TAKE and OPEN buttons" width="300"><br><b>The audience</b><br><sub>Anyone can guess the next move from a phone. The guess stays hidden until the move is made.</sub></p>

<img src="docs/assets/divider.svg" width="100%" alt="">

## Test it yourself

### Part 1. Play a full show

You need a browser. You do not need a wallet, tokens or an account.

| Step | Do this | You should see |
|:---:|---|---|
| 1 | Open [**/play**](https://banker-web-beryl.vercel.app/play) and answer the free question | Six cases to choose from |
| 2 | Pick your lucky case and press **Open the show** | Five setup steps get ticked off. This can take a few seconds |
| 3 | Wait for the Banker | A dollar offer and a 20 second timer |
| 4 | Press **Audience view** and open it on your phone or another tab. Tap TAKE or OPEN | Your pick is sealed. The player cannot see it |
| 5 | Go back to the player tab and press **Open a case** | The case shows its value and a new offer arrives |
| 6 | **Hold** the TAKE button for about a second | The offer is accepted and the show settles |
| 7 | Read the result page | A PAID stamp, all six cases public and `Magic Action · source 1` on the receipt |

One show runs at a time. If someone else is playing, wait for their show to finish, or open [episode 23](https://banker-web-beryl.vercel.app/episode/23) to see a finished one.

### Part 2. Check the proof

| Step | Do this | You should see |
|:---:|---|---|
| 1 | Open the [episode 23 transaction](https://explorer.solana.com/tx/53pRPmcRppmLzM8Tr3SpTc3hFi8SJAeEqyXmEmwkjHi2xuc4P6EcpooUycvwkGjoL77dkPSKxzZ2dpYZFVLx4nNe?cluster=devnet) | Success, then `ProcessUndelegation` ×3 and `RecordEpisode` in the logs |
| 2 | Open the [privacy test](https://banker-web-beryl.vercel.app/proofs#privacy) | `null` for the cases during the show and readable data after it |
| 3 | Open the [judge room](https://banker-web-beryl.vercel.app/judges) | Magic Router and Payments API answering live |

### Part 3. Run our checker

It reads public data only. It needs no keys and sends no transactions.

```bash
git clone https://github.com/Abhishek222983101/banker.git
cd banker
pnpm install
pnpm verify:proofs
```

The last line should be:

```text
74/74 required checks passed — ALL GOOD
```

It compares the deployed program with our recorded hash, checks the show receipts and transactions on devnet, reads the privacy result, tests the offer maths and calls the live site.

<img src="docs/assets/divider.svg" width="100%" alt="">

## Real shows on devnet

| Episode | What it proves | Result | Open it |
|:---:|---|---|---|
| **23** | Full show on the live site with a correct audience guess | $34.85 paid | [Show](https://banker-web-beryl.vercel.app/episode/23) · [transaction](https://explorer.solana.com/tx/53pRPmcRppmLzM8Tr3SpTc3hFi8SJAeEqyXmEmwkjHi2xuc4P6EcpooUycvwkGjoL77dkPSKxzZ2dpYZFVLx4nNe?cluster=devnet) |
| **22** | Magic Action settlement from the live site in 2.8 seconds | $31.38 paid | [Show](https://banker-web-beryl.vercel.app/episode/22) · [data](docs/evidence/prod-episode-22-magic-action.json) |
| **16** | The player opens every other case and wins the lucky case | $3.16 paid | [Show](https://banker-web-beryl.vercel.app/episode/16) · [data](docs/evidence/prod-lucky-win.json) |
| **13** | The player waits too long and the show moves on by itself | $28.65 paid | [Show](https://banker-web-beryl.vercel.app/episode/13) · [data](docs/evidence/prod-episodes.json) |
| **11** | An outsider cannot read the cases during the show | $40.71 paid | [Show](https://banker-web-beryl.vercel.app/episode/11) · [data](docs/evidence/web-flow-and-privacy.json) |
| **7** | Five offers, six audience guesses and 23 recorded transactions | $10.27 paid | [Show](https://banker-web-beryl.vercel.app/episode/7) · [data](docs/evidence/e2e-core.json) |

All prizes are test USDC. They have no cash value.

## The Banker's rule

```text
value of a case = SOL amount × live SOL price, up to that case's limit
offer           = total value of the unopened cases × public percentage
```

| Cases left | 6 | 5 | 4 | 3 | 2 |
|---|:---:|:---:|:---:|:---:|:---:|
| **Percentage** | 96% | 90% | 82% | 72% | 60% |

The program checks the price feed before every offer. If the price is old or from the wrong account, there is no offer. Nobody can type in a different number. [Read the full rule](https://banker-web-beryl.vercel.app/rules#formula).

## Why it can be a product

| | |
|---|---|
| **For a brand** | Fund the prizes, know the maximum cost before the show and get a public receipt afterwards. |
| **For viewers** | Join free from a phone and try to read the player. |
| **For a host** | Run another episode as soon as the last one ends. Every show has a result worth sharing. |

## For developers

<details>
<summary><b>Run it locally</b></summary>

```bash
pnpm install
pnpm dev:web          # http://localhost:3000
pnpm typecheck:web
pnpm build:web
cd programs/banker && cargo test
```

Playing a new show from your own copy needs a funded devnet key and the test USDC mint key. The names are in [`.env.example`](.env.example). Keys are never committed.

</details>

<details>
<summary><b>Repo map</b></summary>

| Folder | What is inside |
|---|---|
| [`programs/banker`](programs/banker) | The Solana program in Rust and Anchor |
| [`apps/web`](apps/web) | The Next.js site and API |
| [`scripts`](scripts) | Setup, full show tests and the proof checker |
| [`docs/evidence`](docs/evidence) | Raw results behind every proof |
| [`judge`](judge) | Short files for judges and reviewing agents |
| [`config/devnet.json`](config/devnet.json) | Deployed addresses |

</details>

<details>
<summary><b>Devnet addresses</b></summary>

| Item | Address |
|---|---|
| Program | [`HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX`](https://explorer.solana.com/address/HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX?cluster=devnet) |
| House | [`5e5VWwMAjbHqzcgpN5BueFJ9QGqT7mdZMkCpuqHmSR9S`](https://explorer.solana.com/address/5e5VWwMAjbHqzcgpN5BueFJ9QGqT7mdZMkCpuqHmSR9S?cluster=devnet) |
| Bonus vault | [`ASYxZafD4A2busg8ton1hxVo3aZeoV6s2nZNQDMGBM5j`](https://explorer.solana.com/address/ASYxZafD4A2busg8ton1hxVo3aZeoV6s2nZNQDMGBM5j?cluster=devnet) |
| Prize vault | [`GBwxiQMs58UbnTNTA7Knu7dKeHxBnzCU9dhVJcEdXajf`](https://explorer.solana.com/address/GBwxiQMs58UbnTNTA7Knu7dKeHxBnzCU9dhVJcEdXajf?cluster=devnet) |
| Test USDC | [`82PPPGgi77naFFZ254yYDabMhqFsUqpNoEXqzqaRSWFc`](https://explorer.solana.com/address/82PPPGgi77naFFZ254yYDabMhqFsUqpNoEXqzqaRSWFc?cluster=devnet) |
| TEE validator | `MTEWGuqxUpYZGFJQcp8tLN7x5v9BSeoFHYWQQ3n3xzo` |
| SOL price feed | `ENYwebBThHzmzwPLAQvCucUTsjyfBSZdD9ViXksS4jPu` |

Program SHA256: `b77cef8b782f94082c5944aa3f9fff3398f3744e5c5066df51cff583aeed89d8`. The deploy record is in [`final-deploy.json`](docs/evidence/final-deploy.json).

</details>

<details>
<summary><b>Trust and scope</b></summary>

BANKER runs on Solana devnet with free entry and test prizes. Privacy comes from the MagicBlock TEE and its permission rules, so it relies on the TEE operator. Rollup signatures are checked through the MagicBlock TEE endpoint, while Solana transactions open in Explorer. BANKER is an original format and is not linked to any TV show. Full notes are in [LIMITS.md](LIMITS.md).

</details>

**More for judges:** [Judge guide](JUDGE-GUIDE.md) · [Proof index](PROOFS.md) · [Prompt for a reviewing agent](JUDGE-PROMPT.md) · [Architecture as built](docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md)

<div align="center"><br><b>Built for Solana Blitz v11, Play the Market, on MagicBlock.</b><br><a href="https://banker-web-beryl.vercel.app/play">Take a seat.</a></div>
