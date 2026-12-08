# KV Tensor Bit-Flips in Quantized LLM Inference

> Silent data corruption, task-dependent failure modes, and the K/V asymmetry of post-GEMM fault injection.

**Read the bilingual research post:** https://dzy-hw-xd.github.io/kv-tensor-injection/  
**中文阅读：** https://dzy-hw-xd.github.io/kv-tensor-injection/?lang=zh
**Download original Excel workbook:** [`data/table1.xlsx`](data/table1.xlsx) · [Field guide / 字段与口径说明](data/TABLE1.md)

This is a curated academic presentation of the author's 24-slide study, including speaker notes—not a claim to release the raw experimental system. The post defaults to English and supports an instant Chinese toggle without external dependencies.

| Main finding | W8A8 | BF16 | GPTQ-W4A16 | AWQ-W4A16 |
|---|---:|---:|---:|---:|
| Fault tolerant (%) | **65.8** | 51.2 | 50.1 | 49.7 |
| Crashed (%) | 12.1 | 13.7 | 14.4 | 14.1 |
| Silent data corruption (%) | **22.0** | 35.1 | 35.5 | 36.2 |

Percentages are conditional on **each path's own clean-correct samples**. They are not calculated over all 4,205 prompts. The 13.1 percentage-point SDC gap against BF16 is descriptive; no statistical test is reported.

![Outcome composition after fault injection](assets/figures/outcomes-en.svg)

## Study design

- **Base model:** Qwen2.5-7B-Instruct, 28 decoder layers; GQA (28 Q heads, 4 KV heads), hidden size 3584, dense SwiGLU MLP.
- **Serving:** vLLM 0.8.4 V0, TP=1, eager execution, greedy decoding, temperature 0, maximum model length 2048.
- **Paths:** BF16 / W8A8 / GPTQ-W4A16 / AWQ-W4A16.
- **Evaluation:** GSM8K, MATH-500, MMLU, MMLU-Pro, IFEval, HumanEval, MBPP, BBH — 4,205 samples per path.
- **Injection:** after the fused QKV GEMM returns to BF16, select the K/V submatrix and flip one bit (bit 14 or 13) in one element per run.
- **Cells:** Layer 0 / 14 / 27 × K / V, balanced by rotation across samples. Random seed 2026; `random.Random(2026 + index × 1009)`. No NVBitFI.
- **Classification:** `fault_ok` (still correct), `crashed` (observable failure), or `SDC` (no crash but the previously correct output becomes wrong).

## Key observations

1. W8A8 has the lowest pooled conditional SDC and highest fault tolerance in this configuration.
2. The advantage is concentrated on K projection. At Layer 27, W8A8 reports 1.0% SDC after K injection but 31.9% after V injection.
3. The W4A16 paths do not show a discernible robustness improvement relative to BF16 at this post-GEMM injection point. This experiment does **not** test packed-weight/storage faults.
4. Code-generation failures occur mostly as visible crashes: HumanEval reports 36.4–54.8% crashes and 0.0% observed SDC; MBPP reports 32.7–54.7% crashes and 0.5–3.8% SDC.
5. For the three paths with reported SDC token means, those means are approximately three times their clean means (371.1–392.4 vs 118.8–127.8 tokens). This is a candidate diagnostic feature, not a validated detector. AWQ SDC mean is missing.

The source has an FP16/BF16 inconsistency in the narrative description of W4A16 activations. The post reports only its common BF16 runtime/Marlin BF16 HMMA/FP32 accumulation evidence and does not infer the unspecified activation precision.

## Data and figures

- **[Original `table1.xlsx` workbook](data/table1.xlsx)**: supplied source spreadsheet, copied byte-for-byte. Two sheets, 2,470 populated cells, 163 formulas and nine embedded images. See the [field guide, calculation-scope notes and SHA-256 integrity check](data/TABLE1.md). This workbook is not a normalized per-run event log.
- [`data/table1-manifest.json`](data/table1-manifest.json): sheet inventory, formula count and source-file checksum.
- [`data/benchmark-outcomes.csv`](data/benchmark-outcomes.csv): clean denominators and all three outcomes for each benchmark/path.
- [`data/cell-outcomes.csv`](data/cell-outcomes.csv): 648 long-format rows, covering Overall and eight tasks × six cells × four paths × three metrics.
- [`data/token-consumption.csv`](data/token-consumption.csv): token means and counts from the separately reported token analysis. The missing AWQ SDC value is deliberately empty.
- [`data/PROVENANCE.md`](data/PROVENANCE.md): full provenance, definitions and caveats.
- [`assets/figures/`](assets/figures/): seven accessible, editable English SVG figures, drawn directly from transcribed values.
- [`slides/`](slides/): original source presentation and a PDF copy for convenient reading.
- [`index.html`](index.html): the bilingual static GitHub Pages post.

It is important not to conflate the source workbook with the presentation summary. The workbook's `A1` explicitly warns that some fault_ok / crashed classes include originally non-clean examples, and some of its formulas normalize by the original sample `n`. The article instead uses mutually exclusive classifications conditional on the corresponding clean-correct baseline. Their fault-tolerance / crash percentages are different estimands and are deliberately not silently substituted for each other. See [`data/TABLE1.md`](data/TABLE1.md) for examples and field-level guidance.

This release includes the **unchanged source workbook** and slide-derived **summary tables**, not every raw prompt, completion, evaluation trace, weight, injection implementation, or full reproduction harness. Cell-level denominators are not reported by the presentation. Rounded values may not sum to exactly 100%.

The token table's clean totals differ from the primary results table: 2,177 / 2,140 / 2,100 / 2,104 versus 2,478 / 2,481 / 2,454 / 2,448 for W8A8 / BF16 / GPTQ / AWQ. Its counts satisfy `n_fault_ok + n_sdc = n_clean` and omit a crash row. The two tables are not merged or reconciled by inference.

## Scope and limitations

Findings apply to this model, precision paths, vLLM configuration and specific post-GEMM BF16 perturbation model. The source does not supply hardware model, CUDA/PyTorch versions, quantization calibration parameters, repeated seeds, confidence intervals or significance tests. Model-specific clean baselines differ; comparisons are descriptive, not causal. See the detailed [provenance and limitations](data/PROVENANCE.md).

Related work referenced in the original deck: [Todd et al., *Studying Silent Data Corruption Sensitivity of Precision Reduction Techniques during Deep Neural Network Training*, SC26 FTXS workshop](https://sc26.supercomputing.org/proceedings/workshops/workshop_pages/ws_ftxs106.html). Training findings do not directly transfer to this LLM-inference setting.

## Publication and local preview

The site uses plain HTML, CSS and JavaScript. No build step, framework, analytics, external fonts or third-party scripts are required. GitHub Pages serves the repository root from `main`. `.nojekyll` is included.

To preview from a checkout:

```sh
python -m http.server 8000
# Open http://localhost:8000/
# Chinese: http://localhost:8000/?lang=zh
```

## Citation and author

**@Dzy-HW-XD** (<https://github.com/Dzy-HW-XD>)

```bibtex
@misc{dzy2026kv,
  author       = {{Dzy-HW-XD}},
  title        = {{KV Tensor Bit-Flips in Quantized LLM Inference:
                   A Study of K/V Fault Sensitivity Across Precision Paths}},
  year         = {2026},
  version      = {1.1.0},
  howpublished = {GitHub research note},
  url          = {https://github.com/Dzy-HW-XD/kv-tensor-injection}
}
```

A research note, not a peer-reviewed publication.
