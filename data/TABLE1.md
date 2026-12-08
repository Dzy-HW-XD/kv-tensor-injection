# `table1.xlsx` — original source workbook | 原始工作簿

**Download | 下载：** [`table1.xlsx`](table1.xlsx)  
**Integrity manifest | 完整性清单：** [`table1-manifest.json`](table1-manifest.json)

The workbook is copied **byte-for-byte** from the author-supplied `table1.xlsx`. It is published in its original form for inspection and independent analysis. Its Chinese headings, formulas and embedded images are preserved; the original file is not normalized or rewritten by this release.

本工作簿从作者指定位置 **逐字节原样复制**，供读者查阅与独立分析。保留原有中文标题、公式及内嵌图片，未以导出 CSV 或重写工作簿的方式替代原文件。

## Workbook inventory | 工作簿内容

| Sheet | Used range | Formula cells | Embedded images |
|---|---|---:|---:|
| `GEMM KV Tensor注入` | A1:BH251 | 163 | 9 |
| `GPU MMA 误差` | A1:AB35 | 0 | 0 |

- **2,470** non-empty cells across the two sheets.
- **1,696,437 bytes**; valid ZIP/Open XML package, reopened successfully with `openpyxl` in formula-preserving mode.
- No external worksheet hyperlinks, cell comments, or worksheet protection encountered in the inspection.
- The main sheet includes research configuration / framework narrative, outcome counts, percentages and Cell-level notes. The second sheet includes FP32/BF16 per-bit mismatch information across distributions.
- Workbook document properties contain an author name. By downloading the unchanged source, you also receive those original document properties; this is not used to add a new visible byline to the research post.

## Read before interpreting | 使用时先确认口径

**The workbook is not a normalized export of the full raw experimental log.** It is a curated source table with configuration, summary values, formulas, observations and images. It does not, by itself, supply every prompt, generated completion, raw evaluator trace or injection implementation.

**这不是归一化的逐条实验原始日志。** 工作簿汇总了配置、计数、比例、文字说明和图片；其本身不包含所有完整 Prompt、生成内容、逐条评分轨迹或注错实现。

The main worksheet's `A1` reads:

> 当前fault ok, crashed, sdc包含本身不是clean的注错后成功的

This is an important scope warning: some recorded categories can include examples that were not originally clean-correct. Several displayed count-formula pairs use different denominators. For example, in the GSM8K W8A8 block at row 3:

- `D3/B3`: `343/500 = 68.6%`, the `fault_ok/n` header's original n-normalized result.
- `E3/B3`: `44/500 = 8.8%`, the original n-normalized Crash result.
- `F3/C3`: `117/461 = 25.4%`, the displayed SDC value computed with the clean count.
- The article's conditional classes instead report fault-tolerant `65.5%`, crashed `9.1%`, and SDC `25.4%` with the original PPT clean-correct classification. These are different estimands, not arithmetic mistakes to be overwritten.

Therefore:

1. Read each original header, numerator and denominator before using a percentage.
2. Do **not** silently substitute these original n-normalized percentages for the article's conditional `fault_ok` or `crashed` shares.
3. Do **not** assume every workbook-style fault-tolerance or crash number is already restricted to clean-correct examples.
4. Do **not** infer whole-model probabilities from cell-level or subset summaries. The original Cell note near `I251` supplies particular Cell counts and must be kept with any Cell subset interpretation.
5. Use the separately published CSVs for the exact **presentation-summary** percentages; use this workbook to inspect its **original computations and richer source annotations**. Neither should be mistakenly described as a complete per-run event log.
6. The workbook has 163 live formulas. This release does not alter or claim to have recalculated the formulas; calculations displayed by spreadsheet software may be refreshed on opening according to its settings.
7. The separately reported token-analysis subset and the AWQ missing token mean remain distinct from this source workbook's outcome-count logic. No attempt is made to reconcile unknown subset-selection criteria.

本质上：**原文件中的部分 fault_ok / crash 计数包含本身不是 clean 的注错样本；相应表头采用原始样本 `n` 为分母。PPT 展示的互斥三分类则以 clean 正确样本为条件分母。** 二者是不同统计口径，不可混用、替换或强行合并。工作簿中的 SDC 列按 clean 正确数计算的例子也可能与原表的其他比例采用不同分母。

## Integrity and reproduction | 完整性与复现建议

```text
SHA-256  0fcd637568e1abc868addcfa69c92b647284ed6381c9868fdf9a35d2d395fcf3
Size     1,696,437 bytes
```

Windows PowerShell:

```powershell
Get-FileHash -Algorithm SHA256 .\table1.xlsx
```

See the machine-readable `table1-manifest.json` for sheet counts and original document-properties notes. A successful hash check means the downloaded workbook is identical to the supplied source file, not that all stated or derived experimental values were independently regenerated. Formula presence alone does not establish a full reproduction harness or the correctness of unreported hardware/configuration metadata.

校验通过仅表示下载文件与提供的源文件一致，不意味着代理已重新运行所有实验或证明所有汇总推论。下载者可自行核算公式、追踪分母，并与文章的条件占比说明对照；但文章尚未公开完整注错代码、权重、逐条模型输出和评分器。
