# Techniques notebook

- Temporal coverage and image detail share the VLM context budget. Six
  448×252 images plus the action-choice prompt used 6,425 input tokens in
  the Qwen 2B trial. A larger context preserves image size. Smaller
  images can fit more timestamps but may obscure small tool details.

- Check whether a model uses the overlay itself as evidence. In the
  action-choice rerun, Qwen 2B cited the cyan box while selecting the same
  action as on plain frames. The outline encodes estimated hand location.

- A candidate list can make VLM responses easier to score by requiring one
  exact label. Include close alternatives and an unknown option. Evaluate
  format compliance separately from action recognition, especially when a
  window overlaps several annotations. Freeze the vocabulary before using
  it on held-out recordings.

- To test a dataset-level prompt prior, prepend only the general process
  and workpiece category. Keep the frames and question fixed, and leave out
  clip-specific tools, parts and actions. A plausible action description
  can reflect the prompt, so check tool identification and visible evidence
  separately. The one-window toy-context pilot is a qualitative comparison.

## Cross-recording hand guidance

- Keep the short tool prompt, camera, time windows, frame indices and image
  resolution fixed while comparing plain frames, 35% padded cyan outlines,
  fixed YCrCb masks inside pose boxes, and color masks constrained by 2D
  landmark hulls. Keep the full frame visible under the translucent masks
  so tools and workpieces remain available as evidence.
- Use exact decoded PTS and match to the pose clock relative to its first
  timestamp. A small clock residual verifies the timestamp math. Visually
  inspect the mask placement to assess the pose estimates themselves.
- These overlays use dataset pose estimates. Fine action labels enter only
  the post-inference review, where they update as the source plays. The
  opening windows include idle or unlabeled time and can expose unsupported
  claims of tool use. Action labels alone cannot establish tool visibility.

## Paired raw-frame VLM pilot
- SmolVLM2 500M provides a CPU-only baseline through portable llama.cpp.
  Compare the same four timestamped images and literal prompt. Its warm
  request timing does not include server startup or the earlier smoke test.
- The full-length Qwen and Gemma review verifies image indices and exact
  prompt equality before pairing answers. Track format failures separately
  from semantic accuracy. Qwen echoed the requested schema in this run.
- Full-recording uniform inference partitions the video clock into fixed
  windows and samples four temporal bin centers per window. The runner saves
  each raw answer atomically and resumes with matching inputs and settings.
  References enter the review only after inference.
- The video review pairs a source clip with the exact four model inputs,
  reference intervals, and raw answers. Static answer panels represent the
  whole clip, while the source timestamp advances. The JSON spec records
  the source interval, input frames, reference intervals, and response files.
- A visible-contact rule reduced Gemma's yes rate but left unsupported claims
  in its evidence. Score the yes/no decision and visual evidence separately.
- Compare tool prompts by holding the image inputs, response fields, and
  generation options constant while toggling the inventory. In the evidence
  prompt test, the model often reverted to per-frame prose and hit the token
  cap. Format compliance and valid evidence timestamps need their own checks.
- Across six additional development windows, a neutral process description
  plus object inventory and fixed response fields elicited screwdriver in
  every answer. This is evidence of prompt sensitivity, not tool recognition
  accuracy. Tool presence and tool use need separate visual checks, including
  samples where the tool is absent or stationary.
- Keep workstation context configurable as a general process description
  and possible-object inventory. Compare edits on unchanged inputs. In the
  first test, tool naming improved selectively while process wording biased
  the model toward assembly and away from evidence of disassembly or clapping.
- The pose-assisted variant crops the union of both pose boxes plus context,
  then fits the crop into the same input canvas. Padding can preserve small
  nearby tools, but the crop can cut off context if an estimated box is wrong.
- Compare within each sampler against its full-frame response. On the pilot,
  cropping made some actions more specific and removed the repetitive
  8–12 s output, while precise wheel unscrewing remained unidentified.
- The local Ollama model accepted one image at 2,048 context, but four
  448x252 images required roughly 4,240 prompt tokens. Both methods used
  5,120 context for the completed paired comparison.
- Use identical four-second windows, four ordered full frames, image dimensions,
  instructions and model options. Vary the selected frame indices between
  uniform and MOG2. Save raw responses for inspection before deciding how
  to score predictions. Start with one image to check runtime memory use.
- Timestamp lists contain source times. The pilot preserves the existing
  sampler's early MOG2 warm-up behavior in window zero and logs frame choices.

## Color-based hand proposals
- Compare full-frame guidance using equal source timestamps, resolution and
  prompt. A thin box may attract attention to an incorrect pose estimate.
  A translucent mask retains surrounding pixels but can still alter the
  model's interpretation of tool contact.
- Pose-box gating rejects skin-like clutter outside the box. A convex
  hull from visible projected landmarks can restrict forearm spill,
  but inherits landmark errors and may omit fingers. A color sample
  calibrated on one development clip needs a separate transfer check.
- MOG2 can rank eligible color components without requiring motion.
  Its soft ranking did not change mask area on the first clip.
- To check the pose time origin, compare timestamp-verified video frames
  during fast movement near the beginning and end. Join poses by timestamp.
  Archive frame IDs are unsuitable for inferring order or absolute offset.
  The closest projected landmarks can occur after initial hand contact.
- The official box triple is interpreted as center x, center y, and square
  half-side. Use width for x scaling and height for y scaling. The 1920x1080
  to 320x180 preview scales both axes by one sixth.
- FFmpeg's `fps` filter can retimestamp the source frame it chooses. This
  preview now selects exact source frames and checks their original PTS
  before joining pose timestamps. This removes a measured seven-frame lag.
- Audit reference quality before interpreting IoU. At the start of the
  calibration clip, the official pose estimate places cyan boxes over the
  toy while the visible hands are elsewhere. Box geometry agrees with the
  source landmarks at inspected timestamps, so the pose overlay cannot
  serve as verified hand-localization ground truth.
- Threshold YCrCb chroma, clean with morphological opening and closing, then
  rank connected components by area and pad the two largest eligible boxes.
- Whole-color components merge hands with forearms and can pick up the scene.
  At least 80% containment for 76/104 pose boxes coexisted with zero hits at
  0.50 IoU. Report both to distinguish crop coverage from localization.
- Pose-derived boxes support review only. The proposal function takes RGB alone.

## Motion-guided frame selection
- Current scans score the full resized 320x180 frame at 4 Hz. The initial
  tabletop crop excluded motion outside the work area. Full-frame scores
  include arm, body, and background changes wherever they occur in the image.
- The spatial review uses the same scan as frame selection. Fixed heat scales
  show absolute frame differences and optical-flow displacement across time.
  The foreground panel shows the binary MOG2 mask. Each panel reports the
  fraction of ROI pixels contributing to its score.
- Dense Farnebäck flow estimates displacement between adjacent 4 Hz grayscale
  ROI frames. Score the fraction of pixels moving over one resized pixel and
  reuse the same anchors, context, and score cutoff. This threshold was fixed
  for the pilot. Flow scored 85/142 held-out intervals versus MOG2's 99/142.
- The four-second pilot uses four frame slots per window. Motion methods keep
  the first uniform anchor, select a peak with half a second of context in each
  direction, and fill unused slots uniformly. The scan runs continuously
  across windows so the background model can retain state.
- The ranking depended on the split. Uniform led development fine coverage
  (164/216), while MOG2 led held-out fine coverage (99/142 versus 84/142).
  This pilot samples the first minute of each recording and uses one frame hit
  per reference interval as the coverage criterion.
- Scan 320x180 grayscale video at 4 Hz in a fixed central ROI. Score the
  fraction of pixels changing by more than 15 after blur and the fraction
  marked foreground by MOG2. Both methods share the CPU decode.
- Keep four uniform anchors. Use the strongest eligible peak and samples
  half a second before and after, plus a second peak at least three seconds
  away. Fill unused slots with uniform frames.
- Coverage is the count of reference intervals containing a selected
  timestamp. On three held-out recordings, uniform covered 22 fine and 23
  coarse intervals, versus 19 and 16 for differencing and 18 and 14 for MOG2.
  At a sparse whole-recording budget, clustered context consumes slots that
  could cover other intervals. This comparison does not isolate the effect
  of clustering from the motion score.

## Expanded reference validation
- For the uniform batch, reuse the verified 60 fps timing grid, seek immediately
  before each chosen frame, and confirm the exported frame's exact PTS with
  FFmpeg. Record extraction time separately from the prior timing audit.
- Match fine annotations by official split and exact recording/camera path.
  Validate 30 fps intervals against video duration and check native action IDs.
- First-clap midpoint stills help spot timing offsets. Reviewing motion around
  an interval is needed when the still is ambiguous. Keep these annotation-driven
  review frames outside the baseline sampling inputs.

## Selective 2D landmark extraction
- Fetched the first recording's ZIP member in bounded 4 MiB ranges and
  decompressed in order. Unique range URLs recovered invalid cached responses.
- The extracted JSON matched the upstream ZIP member's length and CRC-32.
- The review overlay streams one JSON frame at a time and joins pose frames
  to timestamps by ID. It subtracts the first pose timestamp to align with
  video zero and draws separate colors for the two hands. ASS rendering
  quantizes overlay event times to centiseconds.

## Burned-in annotation review
- The optional `--hand-boxes data/assembly101/poses` overlay uses the official
  crop triples as center and half extent. It maps the pose clock to video zero
  using the first pose timestamp. The first clip's clap was visually checked.
  The pose file has one fewer timestamp than the full video has frames, so exact
  frame alignment across the whole recording remains unverified.
- Convert 30 fps annotation intervals into timed captions and show overlapping
  labels together. FFmpeg renders the captions and source video clock into a
  separate review MP4. Excerpts preserve the clock by trimming after filtering.
- A real preview showed the expected clap label at 5.300 s. Captions make manual
  review easier while exact endpoint conventions still need confirmation.

## Selective ingestion (implemented and verified on one recording)
- Concept: select explicit recording/camera pairs, not the dataset snapshot.
- Mechanism: query Hugging Face tree metadata, pin revision, cap aggregate bytes,
  stream each selected file and record hashes. Preserve split membership by recording.
  Full video transfer stalled; a 1 MiB range succeeded in 3.29 seconds. Large-file
  downloads now validate 206/Content-Range in 16 MiB chunks. Small Git files use
  their upstream blob hash; hidden LFS hashes are recorded as unavailable.
  Authenticated download exposed the video's upstream hash and verified it.
  Expansion completed with three concurrent file transfers: 35 verified files,
  6.16 GB total, 29 new and six reused. One timeout required a full-file retry;
  bounded range requests alone do not provide persistent resume support.
- Application: one fixed RGB camera and per-recording coarse references first.
- Trade-offs: fine-grained CSVs are distributed per official split, requiring a
  larger transfer even when only one recording is needed. Interrupted files restart.
- Reference: https://huggingface.co/datasets/cvml-nus/assembly101
- Interview takeaway: inspect storage granularity and timebases before designing
  the ingestion interface; reproducibility includes selection and provenance.

## Uniform temporal sampling (implemented; synthetic and Assembly101 tested)
- Concept: an inexpensive, label-independent reference for adaptive methods.
- Mechanism: split first-to-last PTS span into equal bins; select nearest actual
  presentation frames to bin centers, breaking ties toward the earlier frame.
  Deduplicate and log actual budget; retain source PTS and relative seconds.
- Application: full-frame baseline with eight images per whole recording initially.
- Actual run: 16,711-frame 1080p/60 video, 278.516667 s long; eight images
  selected at 17.4, 52.216667, 87.033333, 121.85, 156.65, 191.466667,
  226.283333 and 261.1 s. CPU preprocessing 127.29 s in one run with concurrent
  validation activity. Images visually inspected. Not a recognition result.
- Trade-offs: short actions can fall between samples. Two CPU decode passes are
  simpler and timestamp-faithful but slower than seeking. No recognition claims.
- Reference: local `ffmpeg -h filter=select`, `ffprobe -h`; implementation in
  `assemblyvision/video.py`.
- Interview takeaway: fair adaptive comparisons require actual image counts and
  wall-clock preprocessing cost, not just nominal sampling rates.

## Reference timebases and leakage control (implemented; real spot checks passed)
- Concept: annotation frame numbers and decoded frame numbers are different clocks.
- Mechanism: preserve original annotation indices and use 30 fps for conversion;
  inspect actual video FPS/PTS separately. Check bounds and native vocabulary;
  visually review boundaries. Frame-origin/end inclusivity remain explicit assumptions.
- Application: coarse label TXT parsing and exact video matching in fine CSVs.
- Actual checks: 19 coarse segments, 150 fine-grained segments; all within video
  bounds and native vocabulary. Fine action IDs match labels. Actual video PTS
  starts at zero; 60 fps. Frames at 5.3 and 272.0 s show annotated clap actions,
  and 8.5 s shows toy handling. Reference-driven audit images are separate from
  uniform outputs and must never enter inference sampling benchmarks.
- Trade-offs: numerical checks cannot establish semantic synchronization. Overlapping
  reference events are retained rather than silently resolved into one label.
- Reference: https://github.com/assembly-101/assembly101-annotations
- Interview takeaway: reference labels/boundaries must not drive inference frame
  selection. Keep all views of one recording in one evaluation split.

## Hand pose/crop availability (investigated, not implemented)
- Official card identifies cleaned 2D/3D poses at 60 fps, camera geometry, and
  hand-object crops (125% of pose-enclosing rectangle) in `AssemblyPoses.zip`.
- Metadata size: 71,972,006,749 bytes (~67 GiB). No archive downloaded.
- Separate `poses@60fps/<session>.json` files are legacy 3D poses; the initial
  session's file is 45,570,012 bytes. They are not verified substitutes for cleaned
  per-camera 2D poses/crop coordinates.
- Authorized range inspection succeeded (HTTP 206): read a 65,557-byte tail and
  658,840-byte central directory, not the archive payload. ZIP64 directory contains
  3,381 entries. Local metadata: `data/assembly101/pose_archive_directory.json`.
- Exact matching session entries: `landmarks2D/<session>.json` is 110,902,341 B
  compressed / 341,654,620 B expanded; `hand_bboxes/<session>.json` is 2,015,293 B
  compressed / 12,588,978 B expanded. Timestamp and fixed-camera extrinsics entries
  also exist. These are per-session entries; per-view selection within JSON has
  not been inspected. Selective ZIP member retrieval is feasible in principle;
  extraction, CRC verification and pose-to-video alignment are not implemented.
- No pose files downloaded. Classical image-only crops remain the next planned
  preprocessing path after the uniform baseline passes real-data checks.
