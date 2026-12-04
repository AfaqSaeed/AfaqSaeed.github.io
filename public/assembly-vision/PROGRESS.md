# AssemblyVision progress

## Experiment index in pipeline order

**Pipeline** — Ingest video → sample frames → prepare visual inputs → run the
VLM → assemble a timeline → evaluate against Assembly101 references.

The index follows pipeline order. Detailed entries below retain the individual
runs, settings, timings and artifact paths.

The local [results page](index.html) groups 14 embedded experiment
videos and the frame-budget measurements by pipeline stage.

| # | Pipeline stage | Experiments completed and findings |
|---|---|---|
| 1 | Ingestion and alignment | Verified the Windows toolchain and selectively downloaded one fixed RGB view, then expanded to ten recordings (seven development, three held out). Checked full video decoding, native coarse/fine labels, reference bounds and the 30 fps annotation versus 60 fps video timebase. Retrieved individual pose files and used clap previews, source PTS and box geometry audits to check overlays. |
| 2 | Temporal sampling | Started with uniform sampling. Compared it against full-frame differencing, MOG2 and Farnebäck optical flow at matched frame budgets and visualized their motion maps. Uniform led the sparse whole-recording pilot. In the first-minute full-frame pilot, MOG2 covered 97/142 held-out fine intervals versus 84/142 for uniform. These are evidence coverage measurements. |
| 3 | Visual preprocessing | Tested RGB-only YCrCb hand proposals. Separately tested padded crops from dataset pose boxes, padded cyan outlines, and pose-assisted masks using fixed or calibrated color, landmark hulls and MOG2 component ranking. Compared plain versus outlined or tinted inputs on three development recordings. Masks sometimes followed the visible hands, but neither crops nor overlays reliably recovered screwdriver use. Some official boxes missed the hands despite matching timestamps. |
| 4 | Local VLM baseline | Started with Qwen3-VL 2B on matched four-second uniform and MOG2 inputs, then tested padded inputs. Compared Gemma 3 4B, Qwen3-VL 4B and CPU SmolVLM2 on matched screwdriver, drill and wrench examples. The Qwen models recognized the drill on some examples. Tool pickup, idle tools and actual tool use were often confused. |
| 5 | Prompt design | Compared free-form and short questions, workstation and object-list context, explicit visual evidence and contact rules, toy assembly context, and eight action choices. Object inventories sometimes biased tool mentions. Exact action choices improved response format, but both Qwen models chose “hold or reposition the toy” on the screwdriver diagnostic clip, with and without cyan boxes. |
| 6 | Frame count and hardware | Tested 2, 4, 6 and 20 plain frames on the same four-second segment with Qwen 2B and the action list. Measured 2,267, 4,345, 6,425 and 20,979 input tokens respectively, with contexts of 5,120, 5,120, 8,192 and 24,576. All requests completed. Six frames elicited a possible screwdriver in the explanation, while all four frame counts yielded the same action choice. Ollama reported about 70% GPU-resident allocation at four frames and 38% at twenty. |
| 7 | Timeline and review | Ran matched uniform inference for all 280 windows across two complete tool recordings with Gemma and Qwen 2B. Saved raw answers, timestamps and paired timelines, and rendered review videos with source playback, exact model inputs and reference labels. The structured Qwen prompt mostly echoed the schema, so the full-recording run provides a prompt diagnostic. |

**Evaluation remaining** — Freeze the vocabulary and inference settings using
development clips. Then run matched recognition experiments on the three held-out
recordings and score action labels and event timing. Overlapping-window
reconciliation, event boundary scoring and the requested macro F1 comparisons
remain pending. The ChatGPT comparison also remains pending. Fine action
annotations are kept outside normal inference and used for diagnostic clip
selection, post-inference review and evaluation.

## Toy assembly prompt pilot

- Tested two plain frames at 8.5 and 10.5 s with the same Qwen 2B model,
  action choices, and 5,120 context as the four-frame run. The response
  matched the four-frame answer verbatim. It used 2,267 input tokens and
  took 11.88 s versus 4,345 tokens and 10.10 s for four frames. Ollama
  reported the same loaded allocation. See `outputs/vlm_pilot/temporal-two/`.

- Ran 20 plain 448×252 frames at 5 fps over the same four-second window
  using Qwen 2B and a context of 24,576 tokens. Completed in 96.95 s,
  evaluating 20,979 prompt tokens and generating 61. The model again chose
  "hold or reposition the toy." A text-only replay reported 299 prompt
  tokens, leaving about 20,680 attributable to images and image markers.

- Tested six plain 448×252 frames over the same four seconds with Qwen 2B
  and the same action choices. Raised context from 5,120 to 8,192. The
  local request used 6,425 prompt tokens and took 31.3 s. It still chose
  "hold or reposition the toy" but named a possible screwdriver in the
  evidence and hit the output cap. This establishes six-frame feasibility
  for 2B on this machine. Output is under `outputs/vlm_pilot/temporal-six/`.

- Repeated the action-choice prompt on the same four frames with padded cyan
  boxes from the Assembly101 hand poses. Both Qwen models again chose
  "hold or reposition the toy." Qwen 2B cited the drawn box in its evidence.
  The matched plain versus box review is in
  `outputs/vlm_pilot/toy-action-hand-boxes/`.

- Added eight action choices to the same 9012-b06d 8–12 s prompt.
  Both models selected the exact label "hold or reposition the toy" and
  finished with short evidence statements. Neither selected screwdriver
  loosening, which is annotated for part of this mixed-action window.
  The candidate list was curated for this development test. The
  context-only versus choice-prompt review is in
  `outputs/vlm_pilot/toy-action-choices/`. All 14 tests passed.

- Added a dataset-level description of take-apart toy vehicle assembly and
  disassembly to the existing short question. Tested only 8–12 s on
  9012-b06d with the same four plain frames and both Qwen models.
- Qwen 2B offered drill or screwdriver and reached the output limit.
  Qwen 4B switched from tape measure to a mini-drill-like tool and described
  possible screwing or unscrewing. Neither identified screwdriver use and
  the wheel unambiguously. Both shifted from work on the table toward
  work on the toy. Review saved in `outputs/vlm_pilot/toy-context/`.

## Hand guidance expansion

- Selected two already-downloaded development recordings, 9012-b06d and
  9016-b06a, using the same fixed C10390 RGB view. Both passed exact PTS
  checks on the first 52 quarter-second samples at 60 fps. Fine references
  include screwdriver wheel work and screwdriver tilter work, respectively.
- Reuse the first pilot's three fixed four-second windows and four uniform
  frames per window. The four input variants share the short prompt and
  frame budget. The two Qwen models run locally. Dataset pose estimates
  guide three variants, and fine action annotations enter only the review.
- Added development session selection and a repeatable side-by-side
  `review` command to the hand-guidance pilot. All 14 existing tests pass.
- Reused the 9012-b06d boxes and timestamps. Retrieved the missing
  9016-b06a boxes and timestamps plus 2D landmarks for both sessions from
  individual archive members. No additional videos or full archives.
- All 24 model-input timestamps matched the relative pose clock exactly.
  The pose box centers were within 1.31 source pixels of the corresponding
  landmark bounds in both recordings. Visual inspection still found boxes
  on the tabletop instead of the hands in 9016-b06a. Both mask methods
  produced nonempty masks in 8/12 frames there, versus 12/12 in 9012-b06d.
  Kept the original pose inputs to expose this failure mode.
- Completed 48 local requests. Neither model named a screwdriver in these
  runs. In the 8–12 s wheel window, Qwen 4B called the object a tape measure
  with plain frames and a power drill or driver with all three overlays.
  In the tilter window, it called the object a laser distance meter for
  all four inputs. Qwen 2B hit its output cap on 15 of 24 responses.
- Median request times for 2B and 4B were 10.10 s and 28.01 s on 9012-b06d,
  and 11.48 s and 37.73 s on 9016-b06a. This development comparison
  provides no evidence that the overlays improved tool identification.
- Saved the per-recording label and answer videos, full text answers and
  mask comparison sheets under `outputs/vlm_pilot/hand-guidance-expanded/`.

## Pose-assisted hand-mask pilot
- Ran a follow-up VLM comparison on three four-second windows from 9011-a01
  with plain frames, padded cyan outlines, and 28% translucent A and C masks.
  Both Qwen models saw the same four source timestamps, dimensions, and
  short question for every condition. All 24 requests completed.
- Plain 4B distinguished the idle screwdriver and described clapping and
  pickup in the next window. Its outlines introduced an idle tool-use claim.
  A and C preserved the idle judgment but misplaced the pickup at 4.5 s.
  Neither model identified screwdriver unscrewing at 8–12 s with any variant.
- Median local request time was 7.25 s for Qwen 2B and 29.88 s for 4B.
  This small pose-assisted test gives no clear benefit over plain frames.
  Outputs and video review are under `outputs/vlm_pilot/hand-guidance/`.
- Compared a full-frame YCrCb mask with four pose-assisted variants on
  52 timestamp-verified samples from the first 13 seconds of 9011-a01.
  Variants use box-constrained fixed color, palm-patch calibrated color,
  fixed color restricted by a dilated landmark hull, and fixed color
  with MOG2 as a soft component ranking cue.
- Fixed-color boxes reduced median highlighted pixels from 23,942.5
  to 2,379 at 640x360. The landmark hull reduced it to 1,825 and
  visibly trimmed forearm spill at the clap. The foreground variant
  matched the fixed box pixel count in every frame. The calibrated
  variant was similar in inspected frames. These are mask areas, not
  accuracy measurements. The first frame still misses the hands
  because its pose estimates point at the toy.
- Saved a 13-second verified video, sample binary masks, and frame data
  under `outputs/review/hand-mask-methods/`. All 14 existing tests passed.
  No VLM input experiment run yet.

## SmolVLM2 matched-input pilot
- Removed the workspace-local SmolVLM2 weights, projector, and dedicated
  portable runtime at the user's request. Saved responses and reviews remain.
- Expanded to eight additional four-second examples from three recordings:
  drill fastening and put-down, wrench fastening/loosening and put-down,
  screwdriver wheel work and pickup. All 24 responses used identical
  frames and prompts per example. Clips were chosen from references for
  diagnosis, so this is not a held-out accuracy benchmark.
- Both Qwen models named the drill in two clips and did not name the
  correct tool unambiguously on the other six. SmolVLM2 named none.
  Qwen 4B alone correctly described the drill as unused in the put-down
  clip. All three incorrectly inferred active tool use on the wrench
  put-down and screwdriver pickup frames.
- Median request times were 6.03 s for Qwen 2B, 10.92 s for CPU SmolVLM2,
  and 25.76 s for Qwen 4B. Qwen calls were grouped by model.
- The 32-second review and source inputs are in
  `outputs/vlm_pilot/alternate-tools/short-question-expanded/`.
  The review rendered successfully and all 14 existing tests passed.
- Verified hashes for the official SmolVLM2 500M Q8_0 weights and projector
  and portable llama.cpp b12894 Windows CPU runtime. Downloaded 571,024,814
  bytes into the workspace. One-image smoke and all three four-image
  requests completed.
- With the same frames and short question as both Qwen models, SmolVLM2
  gave broad scene descriptions, named neither drill nor wrench, and
  falsely described using a tool in the idle clip. CPU-only times were
  9.85 s, 9.59 s and 9.35 s after the smoke request.
- Three-model side-by-side review is under
  `outputs/vlm_pilot/alternate-tools/short-question/review-smolvlm2.mp4`.
  Checked frame and prompt equality, verified 12 s duration, and visually
  checked the drill panel. All 14 tests passed.

## Three-model short-prompt comparison
- Downloaded the approved Qwen3-VL 4B Instruct Q4_K_M model and verified
  identical frame indices and prompt text across all three models on
  the drill, wrench, and idle screwdriver clips.
- Qwen 4B named the drill and described driving a screw, identified the
  idle screwdriver without claiming use, and misidentified the wrench.
  It took 16.27–22.84 s per request, including load where applicable.
  Ollama reported 1.78 GB resident in VRAM during these requests.
- The 12-second comparison is
  `outputs/vlm_pilot/alternate-tools/short-question/review-three-models.mp4`.
  Visually checked the idle comparison. All 14 tests passed.

## 2026-12-04 — full-length Gemma uniform baseline
- Tested the short tool question on identical uniform frames from drill,
  wrench, and stationary-screwdriver four-second windows. Qwen 2B named
  the drill and confused the wrench with the toy truck. Gemma 4B named a
  wrench in the drill window and a magnifying glass in the wrench window.
  Both falsely claimed use of the visible idle screwdriver. Saved raw
  responses and a 12-second review in `alternate-tools/short-question/`.
- Only two local models accept images. Qwen3-VL 4B Instruct Q4_K_M is
  proposed as a third comparator, pending approval of the 3.3 GB model.
- Debugged Qwen on the 124–128 s drill window with identical four frames.
  Original prompt echoed fields at both 5,120 and 8,192 context, with 4,328
  prompt tokens and normal stop. At least 8,435 MiB system RAM remained
  available and GPU usage peaked at 2,732 MiB in sampled counters.
- Removing the field list yielded prose. A shorter question named a power
  drill, but described attaching a green component rather than identifying
  the annotated spare-wheel action. This supports a prompt-dependent
  failure in this window. Artifacts are in `alternate-tools/qwen-debug/`.
- Re-ran the exact 280 inputs and prompts with Qwen3-VL 2B Instruct Q4_K_M.
  The cached model had to be restored. The first pull failed resolving
  the registry host, and a retry completed. Matched prompts and indices
  were checked before building the review.
- Qwen request time totaled 3,771.38 s (62m 51s), median 13.93 s.
  All responses stopped normally. In 276/280 it echoed only field names
  or instructions. Four added evidence prose and none filled all five fields.
  This is a prompt failure on the matched baseline, not a recognition score.
- Paired timeline and review are `gemma-qwen-full-timeline.json` and
  `review-gemma-qwen-full-uniform.mp4` under `outputs/vlm_pilot/alternate-tools/`.
  All 14 existing tests passed.
- Recovered the approved Gemma 3 4B model after the local Ollama cache was
  missing it. Ran all 280 independent four-second windows, including shorter
  tail windows, on the complete drill and wrench recordings. Used four uniformly
  selected full frames per window and the existing contact-evidence prompt.
- Completed 41 drill and 239 wrench calls. Total request wall time was 4,904 s
  (81m 44s), excluding download, frame extraction and rendering. Median request
  times were 9.43 s and 19.28 s respectively. All 280 responses stopped normally.
- The targeted drill and wrench windows still returned screwdriver and clamp,
  respectively. No full-recording recognition accuracy has been scored.
- The 1,117.58 s review, `review-gemma-full.mp4`, shows all 280 window
  responses against active Assembly101 intervals. The JSON timeline and raw
  responses are under `outputs/vlm_pilot/alternate-tools/`.

## 2026-12-03 — alternate-tool spot checks
- Downloaded both complete C10390 recordings with approval. The 3,284,293,540
  bytes passed upstream hash verification. The drill source runs 162.883 s
  and the wrench source runs 954.650 s.
- Exported three continuous reviews, each 1,117.583 s at 12 fps, with
  the drill followed by the wrench. The reference panel shows active
  annotations throughout. Existing model answers appear at review times
  124–128 s and approximately 239–243 s. All other times show Not evaluated.
- Added `render_vlm_set.py` to reuse the common unevaluated segments.
  Verified duration and visually checked the wrench answer panels.
  All 14 existing tests passed.
- Produced three eight-second side-by-side videos covering both excerpts:
  uniform full frames, MOG2 full frames, and padded crops with uniform
  timestamps. Added a reusable JSON-driven renderer in
  `assemblyvision/render_vlm_review.py`. All videos probe as 1440x864
  with 96 frames. All 14 tests passed.
- Wrench crops use official pose boxes with four matching timestamps.
  The exact drill take has no official pose boxes in the archive, so its
  crops use visibly marked manual boxes. Both use the existing 35% padding.
- Qwen repeated the field names in all six requests with the contact prompt.
  Gemma called the cropped drill a screwdriver but described turning a screw.
  It said no tool was in use on the padded wrench frames.
- Video files and their input JSON specs are in
  `outputs/vlm_pilot/alternate-tools/`.
- Found drill and wrench annotations outside the frozen ten-recording
  subset. Extracted four-second clips at 124–128 s from 9013-a28 and
  76–80 s from 9014-b05a using bounded HTTP ranges. FFmpeg fetched roughly
  25 MB per recording. Both excerpts decoded to 240 frames at 60 fps.
- Ran Gemma's existing contact prompt on four full frames per sampler.
  Both called the drill a screwdriver. Uniform called the wrench a hand
  and MOG2 called it a clamp. All four predicted tool use.
- Clips were chosen using action references for this diagnostic only.
  MOG2 starts at each excerpt's beginning. Its cold background state can
  affect selection. These recordings are outside the frozen evaluation set.
- Inputs, clips, contact sheets, and raw responses are in
  `outputs/vlm_pilot/alternate-tools/`.

## Second local VLM candidate
- Tested a Gemma contact-gated prompt on all 12 matched inputs. Tool-use yes
  fell from 12/12 to 7/12. Both stationary-screwdriver inputs changed to no,
  though the evidence falsely said it was held. Both 9013-c03b inputs still
  called the toy a multimeter. Holding alone still elicited yes in several
  cases. See `gemma-contact-gate-comparison.json` in the development pilot.
  All 14 tests passed.
- Gemma 3 4B passed one-image and four-image runs. Completed 12 matched
  requests on the six development clips with the same no-inventory prompt
  and settings as Qwen. All returned five fields and a supplied evidence
  timestamp, accepting Gemma's Tool alias for Visible tool. Qwen returned
  zero five-field answers and hit the output cap nine times.
- Gemma claimed tool use in all 12, including 9014-b02a where the screwdriver
  stays on the bench in selected frames. Other outputs confused the toy/tool
  with a drill or multimeter, or counted the headset as the tool.
- Median wall time was 6.77 s for Gemma versus 9.48 s for Qwen in the
  earlier run. Gemma reported 1,268 prompt tokens and 1.54 GB VRAM resident.
  See `outputs/vlm_pilot/development-window-04-08/gemma-qwen-comparison.json`.
  All 14 existing tests passed.
- User approved the download. Ollama downloaded `gemma3:4b`, verified the
  SHA-256 digest and registered the model. Inference checks are pending.
- Selected Ollama Gemma 3 4B (3.4 GB download) as a different model family
  for a paired comparison. The local Ollama inventory has no second offline
  vision model. GPU had 3,109 MiB free out of 4,096 MiB when checked.
- Other-model runs now write to model-specific paths to preserve the Qwen
  baseline. After download approval, smoke-test one image and then four.
  Compare on existing inputs with the same evidence prompt and generation
  settings, and record model residency, latency and response quality.

## Reusable process-context prompt pilot
- Isolated the inventory using identical tool-visibility, tool-use, and
  evidence instructions with and without the object list. Ran 24 requests
  across the same 12 full-frame inputs. Screwdriver mentions were 0/12
  without inventory and 1/12 with it. Neither variant produced all five
  requested fields. Output caps were reached in 9/12 and 8/12, respectively.
- The inventory mention occurred in 9021-a29 MOG2 at an unsupplied 0.000 s
  timestamp. The selected images show a blue tool-like object on the bench
  while the worker handles the vehicle. They do not establish tool use.
- The evidence requirement reduced copying of object names relative to the
  previous prompt, but free-form instructions did not yield a reliable
  tool-use field. See `tool-evidence-comparison.json` in the development pilot.
- Tested the neutral workstation and separated tool/action fields on the
  4–8 s window of the six other development recordings. Compared the original
  and revised prompts for both uniform and MOG2 using the same full frames
  and settings, for 24 local requests. Held-out recordings were excluded.
- The original mentioned screwdriver in 0/12 outputs. The revised version
  mentioned it in 12/12, including the two recordings without a screwdriver
  action annotated in this window. Mention counts do not establish whether
  the tool was visible or used. It returned unknown action in 8/12; the
  other four said placing. None named clapping or unscrewing.
- Saved answer pairs and window references in
  `outputs/vlm_pilot/development-window-04-08/comparison.json`.
- Added an optional workstation description and possible-object inventory in
  `configs/vlm_process_context.json`. Replayed all 12 calls on the same raw and
  padded inputs, selections, model and generation settings. The context has
  no per-clip labels, action boundaries, or expected step order.
- The prompt helped name a screwdriver on raw uniform at 4–8 s and padded
  uniform at 8–12 s. However, it biased responses toward assembly, including
  attaching a fastener while the reference says unscrewing. Padded MOG2 lost
  its earlier correct clap answer. No overall improvement claim.
- Context responses are in each pilot's `responses-vlm_process_context/`.
  All 14 existing tests passed.

## 2026-12-02 — raw-frame VLM pilot prepared
- User prioritized side-by-side VLM outputs for uniform and MOG2 full-frame
  sampling before further hand preprocessing.
- Prepared six four-image inputs from the first three fixed four-second windows
  of development recording 9012-b06d. Exported 17 distinct 448x252 JPEGs.
  The prompt uses ordered image timestamps and requests an action, object,
  visible evidence and abstention when unclear. References stay outside inference.
- Added a local Ollama runner with an installed-model check, one-image smoke
  mode, and per-call raw response, latency, runtime and model metadata.
- Ollama is installed. Its local cache contains Llama 3.1 8B and lacks a vision
  model. Qwen3-VL-2B Instruct Q4_K_M is a 1.9 GB candidate pending download
  approval under AGENTS.md. No model outputs measured yet.
- Input preparation succeeded and all 14 existing tests passed.

## Raw-frame VLM pilot run
- Ollama downloaded and checksum-verified Qwen3-VL-2B Instruct Q4_K_M
  (manifest ID afc393e3572c). A one-image smoke request succeeded.
- Four images required about 4,240 prompt tokens. The 2,048-token context
  rejected the request, so all six paired calls ran at 5,120 context.
- Raw outputs and timings are in `outputs/vlm_pilot/9012-b06d/responses/`.
  Calls took 5.41–11.72 seconds including cold load where applicable.
  Ollama reported 1.82 GB resident in VRAM, not a peak measurement.
- Both samplers produced generic toy interaction on the 4–8 s window and
  missed the clap and screwdriver details. Both 8–12 s answers repeated
  'robot' manipulation and reached the 160-token cap, missing wheel unscrewing.
  No accuracy or winner claim from this three-window development pilot.
- All 14 existing tests passed after the run.

## Pose-assisted padded-crop VLM pilot
- Reused exactly the six raw-frame jobs and 17 unique source frames.
  Cropped the union of official cyan boxes with 35% padding per side
  and a minimum of 48 source pixels. Preserved aspect ratio in a
  448x252 canvas. All selected pose timestamps matched, with zero fallbacks.
- Same model, prompt, context, and generation settings. MOG2 named the
  clap at 5.0 s. Uniform described tool use at the wheel in 8–12 s.
  MOG2 mentioned a tool in 8–12 s but described making a mark on the body.
  Neither named the annotated unscrewing action. All six outputs stopped normally.
- Requests took 5.76–11.71 s and used 4,237–4,240 prompt tokens.
  This is a qualitative development comparison with dataset pose estimates.
- Crop geometry, raw outputs, and an 8–12 s contact sheet are in
  `outputs/vlm_pilot/9012-b06d-padded/`. All 14 existing tests passed.

## 2026-12-01 — environment and milestone 1

### Verified environment
- Windows native; Python 3.11.5 at `C:\Users\afaqs\anaconda3\python.exe`.
- Created project `.venv` (3.11.5), without external Python packages.
- Git 2.40.1.windows.1; initialized repository after a sandbox write restriction.
- FFmpeg and ffprobe 9.0.1 available under `C:\msys64\ucrt64\bin`.
- NVIDIA RTX 3050 Ti Laptop GPU, driver 576.88, 4096 MiB VRAM;
  3178 MiB free at inspection. Driver reports CUDA compatibility 12.9; no CUDA
  toolkit or model-runtime validation performed.
- CIM RAM query was access-denied; Windows GlobalMemoryStatusEx independently
  verified 15.86 GiB physical RAM, 4.56 GiB available at inspection.
- Windows `py` launcher is unavailable; use `.venv\Scripts\python.exe`.

### Decisions and implemented work
- Assembly101 replaces manual/self-recorded data as the primary evaluation source.
- Updated AGENTS.md with selection, licensing, timebase and leakage policies.
- Built standard-library selective downloader: pinned revision, per-session/view
  config, byte cap, streamed files, size/hash checks and download manifest.
- Initial fixed RGB view C10390_rgb, session 9011-a01; planned total 560,142,770
  bytes including action vocabulary and assembly/disassembly coarse references.
- Live metadata plan succeeded at revision
  `bfc15ea5e3f0bc8f8c232af6c1b45aa137a9d967`. An earlier unauthenticated metadata
  attempt timed out; rerun succeeded. No dataset-wide transfer requested.
- Uniform sampling records actual PTS, relative seconds, source indices and cost.
- Coarse/fine annotation readers preserve native action labels and 30 fps indices.
- Evaluation verifier checks vocabulary, temporal bounds, FPS/PTS and full decoding.
- Separate references directory; sampling accepts video only, never references.
- Approximately 7 development / 3 held-out sessions planned after first-recording
  validation. Expansion and adaptive/hand-aware processing have not begun.

### Actual tests
- `.\.venv\Scripts\python.exe -m unittest discover -s tests -v`: **14 passed**.
- Real FFmpeg integration test generated a 2-second, 60 fps, 160x90 synthetic
  video, decoded 120 timestamps and extracted four JPEGs with matching PTS.
- Unit checks cover variable-rate selection, short videos, invalid inputs,
  30 fps reference conversion, native labels/bounds, coarse/fine readers,
  recording split separation, selective plans, byte caps, truncation/oversize,
  destination traversal, verified existing downloads, Git blob checks, validated
  HTTP ranges and rejection of unbounded server responses.
- Synthetic data is only a mechanics test, not assembly recognition evidence.

### Dataset investigation
- CC BY-NC 4.0; attribution and noncommercial use; Hugging Face gate acceptance.
- Fixed cameras in first listed session range from 560,133,002 to 1,188,637,473 bytes.
- Fine references: train 100,677,017 B; validation 34,544,546 B; test 47,993,475 B;
  action vocabulary 81,530 B. Coarse references are individual small text files.
- Cleaned 2D/3D poses and crop coordinates bundled in 71,972,006,749-byte ZIP.
  Inspected only 724,397 bytes of ZIP64 metadata via HTTP Range; 3,381 entries.
  Matching cleaned 2D poses: 110,902,341 B compressed; hand boxes: 2,015,293 B
  compressed. No pose payload extracted. Details in TECHNIQUES.md.
- Public annotation specification says 30 fps indices versus documented 60 fps raw
  video. Frame origin and inclusive/exclusive endpoint conventions remain unresolved.

### Transfer and split investigation
- Initial downloads returned HTTP 401 (GatedRepo) because HF_TOKEN was absent.
  User subsequently saved HF_TOKEN; access succeeded without exposing credentials.
- First full-file video request stalled before a complete buffer arrived; stopped
  it and verified a bounded 1 MiB range in 3.29 seconds. Downloader now uses
  validated 16 MiB ranges; the selected video is transferring successfully.
- Retrieved six small official coarse split lists (61,626 bytes total). The initial
  calibration session belongs to official test. Its already-inspected labels mean
  it stays development-only in this custom prototype and is excluded from any
  official test claim. No held-out inference inputs receive references.
- Prepared `configs/assembly101_expansion.json`: initial calibration recording plus
  six official-train development recordings and three official-validation held-out
  recordings. Ten distinct participant IDs; phases intersect official split lists.
  This is a custom subset, not the official benchmark. Additional videos not fetched.
- Metadata-only expansion plan totals 11,803,897,763 bytes, above its provisional
  8 GB cap; downloader correctly refused it. Largest candidate is 2,787,686,381 B.
  User preference requested: smaller recordings, ~12 GB plan, or defer expansion.
- Prepared smaller default after inspecting alternatives from the same participant
  and official split: **5,973,740,711 bytes, 31 files**, verified metadata-only.
  Config contains seven development and three held-out recordings, ten distinct
  participant IDs. Selection favors smaller files and is not representative.
  No expansion videos downloaded; user may override this prepared default.

### Real-data validation results
- Initial download completed: 560,142,770 bytes across four files. Video upstream
  SHA-256 verified (`fbdf9efa82d494bb652f501d4e939e1f4de094bf4514297a4f12f03f853d2271`);
  annotation Git blob hashes checked. Manifest stored under `data/assembly101`.
- Actual video probe: H.264, 1920x1080, 60/1 fps, 16,711 frames,
  278.516667 seconds, start PTS 0, timebase 1/15360.
- Added matching fine-grained test CSV and vocabulary; total configured ingestion
  **608,217,775 bytes**. Existing video reused after hash verification. Fine CSV
  upstream SHA-256 verified; references remain separate from sampling inputs.
- Full FFmpeg decode passed, 16,711 strictly increasing frame timestamps, last PTS
  278.5 s. Coarse references: 9 assembly + 10 disassembly events, vocabulary 202;
  fine references: 150 exact session/view matches, vocabulary 1,380. All labels,
  fine action IDs and time bounds passed validation.
- Visual audit at 2.5/5.3/8.5/272.0 s: clap visible at 5.3 and 272.0 s,
  toy handling at 8.5 s; gross beginning/end alignment supported. Exact frame-origin
  and endpoint convention remains unresolved (provisional zero-based/exclusive).
  Audit frames are reference-driven and isolated from baseline outputs.
- Uniform baseline produced eight full-resolution JPEGs with exact source frame
  indices and PTS, contact sheet visually inspected. Measured CPU preprocessing
  **127.29 seconds**; one run with concurrent validation activity, not a controlled
  performance benchmark. No inference, accuracy or calibrated-confidence claims.
- Artifacts: `outputs/uniform_first/manifest.json`, `contact_sheet.jpg`, and
  `outputs/verification/{assembly,disassembly,fine}.json`.
- Final automated suite: **14 tests passed**, including both coarse and fine CLI
  verification on a generated 60 fps video, plus real-data checks listed above.

### Status and next step
- Initial one-recording ingestion/reference/uniform-sampling milestone is implemented
  and tested. The ten-session expansion is prepared, not downloaded. No motion,
  hand processing or VLM stage has been implemented yet.
- Resolve frame endpoint convention before boundary metrics. Next incremental work:
  freeze/download the selected expansion, add label-independent fixed-duration
  clip windows, then compare classical adaptive sampling at matched budgets.
- Environment remains local-first; no large pose archive, models, paid resources,
  training, or system-wide dependency installs performed.

## 2026-12-01 — authorized subset expansion
- User requested download of the prepared ten-recording subset.
- Added corresponding fine-grained train/validation/test CSVs to the expansion
  config; existing test CSV and vocabulary are reused after verification.
- Pinned plan: 35 files, 6,157,037,279 bytes total including already-local files;
  seven development and three held-out sessions, fixed RGB C10390_rgb only.
- Confirmed 217.3 GiB free disk space before download. Three concurrent bounded
  transfers completed: **35/35 files verified**, 29 newly downloaded and six reused.
- All files match declared sizes and upstream hashes; no `.part` files remain.
  One recording timed out, restarted successfully and passed its hash check.
- Header probes passed for all ten videos: 1920x1080, 60 fps, 47.99 minutes total.
  This expansion check does not claim full decoding or semantic annotation
  alignment for the nine new recordings; those checks remain next-stage work.
- Download progress is persisted in `data/assembly101/expansion_download_manifest.json`.
- Probe metadata is in `data/assembly101/expansion_probe_report.json`.
- Fetched and CRC-checked the first session's official hand boxes and timestamps
  through ZIP byte ranges. Rendered a 13-second fine-label review with hand boxes
  and visually checked the clap at 5.300 s.

## 2026-12-02 — first recording's 2D landmarks
- Retrieved the official `landmarks2D` ZIP member for session 9011-a01 using
  bounded HTTP ranges. The 110,902,341-byte compressed member extracted to
  341,654,620 bytes and passed the ZIP CRC-32 check.
- Added `review --hand-landmarks data/assembly101/poses` and rendered
  `outputs/review/first-13s-landmarks.mp4`. The points follow the visible
  hands at the 5.300 s clap spot check. All 14 existing tests passed.
- Relative pose timestamps differ from the 60 fps frame grid by at most
  0.67 ms. The pose archive covers 16,710 timestamps for 16,711 video frames.
  The visual check covers the preview, with whole-recording alignment pending.
- Added the `review` command for manual alignment. Rendered a 12-second fine-label
  preview and visually confirmed “clap hand” at source time 5.300 s. All 14
  existing tests passed.
- Next: validate new recording/reference alignment, then run the uniform baseline
  across the frozen subset before introducing adaptive sampling.

## 2026-12-02 — expanded subset validation
- All ten recordings passed reference vocabulary and time-bound checks.
  Verified 182 coarse intervals and 1,798 fine intervals, including fine action
  IDs and exact camera paths. See `outputs/verification/subset-references.json`.
- Extracted a first-clap midpoint frame from each new recording for a visual
  audit. Several show clear hand contact. Ambiguous stills require motion review.
  The contact sheet is in `outputs/verification/subset-audit/contact.jpg`.
- Full decode and timestamp checks run sequentially with results in
  `outputs/verification/subset.json`. The original recording and the first
  expansion recording passed at the time of this update.

### Uniform baseline across the frozen subset
- All ten recordings passed full decode and timestamp checks. The batch exported
  80 JPEGs from video alone, eight per recording, under `outputs/uniform_subset/`.
- Selected the same frame indices as the earlier first-recording run. For this
  batch, FFmpeg sought to each selected frame and verified its source timestamp.
  Extraction took 32.60 seconds in total, excluding the earlier decode checks.
- See `outputs/uniform_subset/summary.json` for per-recording manifests.

### Matched-budget motion comparison
- Compared uniform, ROI frame differencing, and MOG2 across all ten recordings,
  with eight video-only selections per recording per method. Used the locally
  installed OpenCV 4.11.0. References were read after selection for coverage.
- Development fine/coarse hits out of 1,140/124: uniform 51/50, differencing
  45/39, MOG2 41/36. Held-out hits out of 658/58: uniform 22/23,
  differencing 19/16, MOG2 18/14.
- Shared CPU scan and adaptive selection took 31.90–77.32 seconds per recording,
  excluding image export. This timing is distinct from uniform JPEG extraction.
- All 14 existing tests and synthetic checks for the budget, fallback,
  pre/post context, and half-open coverage passed.
- Uniform led on interval coverage in both splits at this whole-recording
  budget. This experiment measures sampled evidence coverage. Recognition
  metrics and short-window experiments remain pending.
- Reports: `outputs/sampling_comparison/summary.csv` and `per_recording.json`.

### Four-second window pilot
- Compared the first minute of each recording in 15 nonoverlapping four-second
  windows, with four frames per window. Each method selected 600 frames overall.
- Development fine coverage out of 216: uniform 164, differencing 153, MOG2
  153. Held-out fine coverage out of 142: uniform 84, differencing 89, MOG2 99.
  Development coarse coverage was 24/25, 23/25, and 23/25, respectively.
  All three covered 10/10 held-out coarse intervals.
- Shared motion scanning took 10.88–12.70 seconds per minute of source video.
  All 14 existing tests passed, plus synthetic window bounds, budget, fallback,
  and motion context checks.
- Results are in `outputs/window_comparison/`. This first-minute pilot measures
  interval coverage. Next, develop classical hand candidates on development
  recordings and preserve the uniform baseline for recognition comparison.

### Optical flow and sampling overlay
- Removed the fixed tabletop crop from all motion scoring and map rendering.
  Verified all three maps register motion outside the former crop. The updated
  13-second video is `outputs/review/first-13s-motion-full-frame.mp4`.
- Repeated the four-second pilot with full-frame scores. Development fine hits
  were 164, 153, 155, and 157 out of 216 for uniform, differencing, MOG2, and
  flow. Held-out hits were 84, 91, 97, and 93 out of 142. All four covered
  10/10 held-out coarse intervals. All 14 tests passed.
- The full-frame pilot results are in `outputs/window_comparison_full_frame/`.
- Re-ran all four methods on development recording 9012-b06d using
  `compare_windows --session`. Of 41 fine intervals in the first minute,
  uniform covered 29, differencing 27, MOG2 27, and flow 30. All covered
  both coarse intervals. Rendered a 13-second full-frame motion preview.
- Rendered `outputs/review/first-13s-motion-maps.mp4` from the experiment's
  spatial maps. Verified 52 frames at 4 Hz and inspected the clap at 5.25 s.
- Repeated the same pilot with Farnebäck optical flow. Fine coverage was
  157/216 on development and 85/142 held out. Coarse coverage was 23/25
  and 10/10, respectively. All earlier method totals reproduced.
- Flow scoring added 1.15–1.27 seconds of measured CPU work per minute of
  source. All 14 existing tests passed, plus stationary/translated image checks.
- Results are in `outputs/window_comparison_flow/`. The 13-second comparison
  video at `outputs/review/first-13s-sampling-overlay.mp4` flashes each method
  at its selected timestamps and retains action labels and hand landmarks.

### Classical hand candidate pilot
- Reused the same color heuristic on development recording 9012-b06d.
  Verified a 13-second, 52-frame overlay and binary mask preview at
  `outputs/review/9012-b06d-hand-mask.mp4`. At 4.75 seconds the
  heuristic picks up the visible hand and forearm, clothing and colored rails.
- Retrieved and CRC-verified the official pose box and timestamp members for
  9012-b06d. Rendered the cyan overlay with 52 matching relative timestamps
  under the first-pose time-origin assumption. At 4.75 seconds the pose boxes
  overlap the visible hands. Preview and timing report are in
  `outputs/review/9012-b06d-cyan/`. All 14 tests passed.
- Checked the shared time origin with early and late clap sequences. Verified
  source PTS on four approach/contact frames and compared pose overlays at
  minus two, zero, and plus two 60 fps frames. Zero was the better shared
  match in the inspected frames. The two-frame shifts visibly misplaced
  landmarks during the late approach. Retained the zero-offset convention.
  This spot check does not resolve a possible one-frame offset or prove
  alignment for every frame. See `outputs/verification/clap-sync/offset-check.jpg`.
- Audited the drawing convention for all 104 sampled pose boxes. With
  `(center_x, center_y, half_side)`, the median center error against the
  2D landmark bounds was 0.75 source pixels (max 1.29). Swapping x and y
  raised the median error to 381.62 source pixels. The half-side matched
  half the larger landmark span within one source pixel.
- Rechecked frame synchronization using FFmpeg frame checksums. The original
  `fps=4` preview drew each pose on video content seven source frames later
  (116.7 ms) for all 52 samples. The corrected preview explicitly selects
  every 15th 60 fps source frame, verifies its PTS, and logs the matched
  pose frame ID. All 52 relative timestamps match. The archive-to-video
  time-zero anchor still uses the first pose timestamp as an assumption.
- The corrected first frame still puts cyan boxes over the toy. Updated
  diagnostics are 75/104 at 80% containment and 0/104 at 0.50 IoU.
  See `outputs/review/classical-hand-pts-checked/`. All 14 tests passed.
- Visual audit found official pose boxes over the toy while the hands were
  elsewhere, particularly at the start. Sampled box centers and sizes match
  their 2D landmark extents in the source data. Treat these boxes as noisy
  pose estimates. Previous overlap numbers are diagnostics against those
  estimates and cannot establish localization accuracy on visible hands.
- Updated the preview legend and report status. A manually reviewed set of
  visible hand boxes is needed before using overlap as a quality metric.
- Implemented full-frame YCrCb thresholding, morphology and connected
  components with padded RGB crops. Candidate generation uses RGB alone.
- Ran the first 13 seconds of the calibration recording at 4 Hz. Out of 104
  official pose-derived boxes, 76 had at least 80% of their area inside one
  proposed crop and zero reached 0.50 IoU. A single crop can cover both hands.
- At the clap, the largest crop spans both forearms and hands. The mask also
  picks up background colors. This baseline is too loose for hand localization.
- All 14 existing tests passed. Preview, sample crops and per-frame scores
  are in `outputs/review/classical-hand-pilot/`.
- Next, test foreground evidence as a soft ranking cue and a way to localize
  hands within arm-sized components. Keep color candidates for stationary
  frames and tune only on development recordings.
