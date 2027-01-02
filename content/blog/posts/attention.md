---
title: "128K 上下文里，Attention 读了什么？"
date: "2026-12-31T14:00:00+08:00"
lastmod: "2026-12-31T14:00:00+08:00"
author: ["Jiwen Jiang"]
description: "同样只看 2,048 个位置，逐个挑 token 和整块读取有什么区别？如果多层共用一份 KV，又有哪些计算可以省掉？"
summary: "从一次解码算起，比较 MHA、GQA、MQA 和 MLA 的缓存，追踪 DSA、MSA、CSA 与 HCA 选中的内容，再看 YOCO 和 CSA2 怎样跨层复用 KV。"
tags: ["Attention", "KV Cache", "Long Context", "Inference", "Transformers"]
categories: ["Deep Learning"]
draft: false
math: true
isCJKLanguage: true
ShowToc: true
TocOpen: false
citationKey: "jiang2026attention"
citationUrl: "https://jiwenj.github.io/blog/posts/attention/"
references:
  - id: 1
    title: "DeepSeek-V3.2: Pushing the Frontier of Open Large Language Models"
    authors: "DeepSeek-AI"
    source: "arXiv:2512.02556v1，§2、附录 A"
    url: "https://arxiv.org/html/2512.02556v1#S2"
  - id: 2
    title: "MiniMax Sparse Attention"
    authors: "Xunhao Lai, Weiqi Xu, Yufeng Yang et al."
    source: "arXiv:2606.13392v1，§3–5、附录 C.1 表 4"
    url: "https://arxiv.org/html/2606.13392v1#S3"
  - id: 3
    title: "MiniMax Sparse Attention 2: Hardware-Efficient Long-Context Modeling at Frontier Scale"
    authors: "Xunhao Lai, Vito Zhang, Yufeng Yang et al."
    source: "arXiv:2612.07395v1，§2.2、§3.1–3.4"
    url: "https://arxiv.org/html/2612.07395v1#S2.SS2"
  - id: 4
    title: "Attention Is All You Need"
    authors: "Ashish Vaswani, Noam Shazeer, Niki Parmar et al."
    source: "NeurIPS 2017，§3.2"
    url: "https://arxiv.org/abs/1706.03762"
  - id: 5
    title: "Fast Transformer Decoding: One Write-Head Is All You Need"
    authors: "Noam Shazeer"
    source: "arXiv:1911.02150，§3"
    url: "https://arxiv.org/abs/1911.02150"
  - id: 6
    title: "GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints"
    authors: "Joshua Ainslie, James Lee-Thorp, Michiel de Jong et al."
    source: "EMNLP 2023，图 2"
    url: "https://arxiv.org/abs/2305.13245"
  - id: 7
    title: "DeepSeek-V2: A Strong, Economical, and Efficient Mixture-of-Experts Language Model"
    authors: "DeepSeek-AI"
    source: "arXiv:2405.04434v5，§2.1、表 1、§3.1.2"
    url: "https://arxiv.org/html/2405.04434v5#S2.SS1"
  - id: 8
    title: "DeepSeek-V3.2 模型配置"
    authors: "DeepSeek-AI"
    source: "config.json，MLA 与索引器维度"
    url: "https://huggingface.co/deepseek-ai/DeepSeek-V3.2/blob/main/config.json"
  - id: 9
    title: "DeepSeek-V3.2 推理参考实现"
    authors: "DeepSeek-AI"
    source: "inference/model.py，Indexer 与 MLA"
    url: "https://huggingface.co/deepseek-ai/DeepSeek-V3.2/blob/main/inference/model.py"
  - id: 10
    title: "A Deep Dive Into the Flash MLA FP8 Decoding Kernel on Hopper"
    authors: "DeepSeek-AI"
    source: "FlashMLA，The FP8 KVCache Format"
    url: "https://github.com/deepseek-ai/FlashMLA/blob/main/docs/20250929-hopper-fp8-sparse-deep-dive.md"
  - id: 11
    title: "MiniMax-M3 模型配置"
    authors: "MiniMax"
    source: "config.json，稀疏层的组数、块长与块数"
    url: "https://huggingface.co/MiniMaxAI/MiniMax-M3/blob/main/config.json"
  - id: 12
    title: "MoBA: Mixture of Block Attention for Long-Context LLMs"
    authors: "Enzhe Lu, Zhejun Jiang, Jingyuan Liu et al."
    source: "arXiv:2502.13189v1，式 6"
    url: "https://arxiv.org/html/2502.13189v1"
  - id: 13
    title: "DeepSeek-V4: Towards Highly Efficient Million-Token Context Intelligence"
    authors: "DeepSeek-AI"
    source: "arXiv:2606.19348v1，§2.3、§4.2.1"
    url: "https://arxiv.org/html/2606.19348v1#S2.SS3"
  - id: 14
    title: "DeepSeek-V4-Flash 推理参考实现"
    authors: "DeepSeek-AI"
    source: "inference/model.py，Compressor 与 Attention"
    url: "https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash/blob/main/inference/model.py"
  - id: 15
    title: "Native Sparse Attention: Hardware-Aligned and Natively Trainable Sparse Attention"
    authors: "Jingyang Yuan, Huazuo Gao, Damai Dai et al."
    source: "arXiv:2502.11089v1，§3、图 2"
    url: "https://arxiv.org/html/2502.11089v1#S3"
  - id: 16
    title: "Reducing Transformer Key-Value Cache Size with Cross-Layer Attention"
    authors: "William Brandon, Mayank Mishra, Aniruddha Nrusimha et al."
    source: "NeurIPS 2024，§3.3、表 4"
    url: "https://papers.neurips.cc/paper_files/paper/2024/file/9e23d020c18e4c40d81c6a0fc7a46f68-Paper-Conference.pdf#page=8"
  - id: 17
    title: "You Only Cache Once: Decoder-Decoder Architectures for Language Models"
    authors: "Yutao Sun, Li Dong, Yi Zhu et al."
    source: "arXiv:2405.05254v2，§2–3、表 1–3"
    url: "https://arxiv.org/html/2405.05254v2#S2"
  - id: 18
    title: "DeepSeek-V4.1-Flash: Pushing the Limits of KV Cache Compression"
    authors: "DeepSeek-AI"
    source: "arXiv:2609.19969v1，图 1、§2.2–2.3、§2.4.4、§3.2.2、§4.2.1"
    url: "https://arxiv.org/html/2609.19969v1#S2.SS2"
  - id: 19
    title: "DeepSeek-V4.1-Flash 逐层配置"
    authors: "DeepSeek-AI"
    source: "config.json，KV 来源层、索引来源层与候选池"
    url: "https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/blob/main/config.json"
  - id: 20
    title: "FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness"
    authors: "Tri Dao, Daniel Y. Fu, Stefano Ermon et al."
    source: "NeurIPS 2022，算法 1"
    url: "https://arxiv.org/abs/2205.14135"
---

假设要从一份很长的实验日志里找出 16 次训练各自的峰值学习率。把日志每 128 个 token 切成一块，假定每个数只占一个 token，散落在 16 个不同的旧块里。轮到最后一个位置提问，给一个注意力头 **2,048 个位置**，一次能把这些数都读回来吗？

DeepSeek-V3.2 的 DSA 可以分别选中这 16 个位置，还剩 2,032 个名额。MiniMax-M3 的 MSA 每组选 16 块，乘起来也是 2,048 个位置。可它必须留一块给当前问题。即使索引器知道所有答案在哪里，单个头也至多读到 15 个旧块{{< cite 1 2 >}}。

再看 MSA2，同样的预算换成了 128 个小块，每块 16 个 token{{< cite 3 >}}。如果把那 16 个数集中写在同一块里，一个大块就能把它们全部带回来。分散到不同的训练记录里，小块给了模型更多选择。

这里问的是某一层、某一个头能直接访问哪些位置。别的头可以分工，前面的层也可能已经把数字搬到了一起。仅凭这道算术题，还推不出哪个模型会答对。

读一篇长上下文模型报告时，我习惯挑一个旧 token，沿着它的 KV 往后追。**写入时存了什么？生成下一词时怎样找到它？再往上一层，还需要重新写一份吗？** 下文用 $T$ 表示当前可见的 token 数，含当前位置，128K 取 $131{,}072$。

<details class="technical-note">
<summary>速查表 · 128K 时，一个查询头的主注意力能读到什么？</summary>

| 设计 | 历史信息怎样保存 | 单个头这一步读取的内容 |
| :--- | :--- | :--- |
| MHA | 各头分别存 K、V | 全部 128K 个位置 |
| GQA | 同组查询头共用 K、V | 全部 128K 个位置 |
| MQA | 所有查询头共用 K、V | 全部 128K 个位置 |
| MLA | 共享 latent 和旋转 key | 稠密模式读全部 128K 个位置 |
| DSA | 逐位置存 MLA 和索引 key | 挑出 2,048 个位置 |
| MSA | 逐位置存 GQA 和索引 key | 本组选 16 块，每块 128 个位置 |
| MSA2 | 逐位置存主 KV，压缩索引 key | 所有头共选 128 块，每块 16 个位置 |
| CSA | 每 4 个位置写一条全局记录 | 选 512 条，另加 128 个窗口位置 |
| HCA | 每 128 个位置写一条全局记录 | 读全部 1,024 条，另加 128 个窗口位置 |
| YOCO | 在模型中点写一份全局 KV | 上半段每层读全部 128K 个位置 |
| CSA2 | 4 层写全局 KV，8 层做检索 | 有全局分支的层读 512 条，另加 128 个窗口位置 |

这里取下文各模型的具体配置，CSA 和 HCA 取 V4-Flash，CSA2 取 V4.1-Flash。只统计主注意力，检索时还会读索引。同一层可以同时采用多种设计，例如在 MLA 上做 DSA。

</details>

## 一条 KV 有多宽

### MHA、GQA 与 MQA

先看标准的因果自注意力。第 $t$ 个位置的第 $h$ 个查询头拿自己的 query，和每个可见位置的 key 做点积。分数经 softmax 归一化后，决定各个 value 在输出中占多少{{< cite 4 >}}。

$$
\begin{aligned}
a_{t,h,s} &= \frac{q_{t,h}^{\top} k_{s,g(h)}}{\sqrt{d_k}}, \\
p_{t,h,s} &= \frac{\exp a_{t,h,s}}{\sum_{j\le t}\exp a_{t,h,j}}, \\
o_{t,h} &= \sum_{s\le t} p_{t,h,s}\,v_{s,g(h)} .
\end{aligned}
$$

这里特意写了一个 $g(h)$，它指定第 $h$ 个查询头去哪一组取 K 和 V。旧位置的 K、V 后面还会用到，推理时把它们留下，就有了 KV cache。旧位置的 Q 完成这一次查询就可以丢掉。

把 64 个查询头排成一行。用 **MHA**（Multi-Head Attention），每个头各写一对 K、V。改成 **GQA**（Grouped-Query Attention），可以每 8 个头共用一对，全层只写 8 对。继续合并到只剩一对，就是 **MQA**（Multi-Query Attention）{{< cite 5 6 >}}。

{{< attention "heads" >}}

如果两个查询头共用 K 和 V，它们读到的结果会一样吗？取两个标量 key $[1,-1]$ 和 value $[1,0]$。第一个头的 query 为 $1$，输出约为 $0.881$。第二个头的 query 为 $-1$，输出就变成了 $0.119$。共享之后，**各头仍然独立决定给每个位置多少权重**。普通 MQA 也没有要求 K 和 V 是同一个向量。

设 KV 头数为 $G$，K、V 的头维为 $d_k,d_v$，每个元素占 $b$ 字节。一条序列在一层留下的缓存为

$$
M_{\text{layer}}=T\,G\,(d_k+d_v)\,b .
$$

取 $d_k=d_v=128$，用 BF16 存储。128K 上下文下，64 头 MHA 占 **4 GiB**，8 个 KV 头的 GQA 占 **512 MiB**，MQA 只占 **64 MiB**。三个数差了很多，三个模型里的每个查询头却都给 131,072 个位置打了分。能省下多少访存，还要看内核能否让同组查询头复用已经取来的 KV。

### MLA 为什么能把矩阵移到查询端

DeepSeek-V2 的 **MLA**（Multi-Head Latent Attention）给了共享另一种做法。把旧位置的隐藏状态投影到一个向量 $c_s$，各头用自己的矩阵 $U_h^K,U_h^V$ 从中得到内容 key 和 value。看起来，来了一个新 query，就得把十几万个 $c_s$ 重新展开一遍{{< cite 7 >}}。

先把位置编码搁在一边。对同一个查询头，矩阵乘法的结合律刚好可以用两次。

$$
\begin{aligned}
q_h^\top (U_h^K c_s)
  &= \big((U_h^K)^\top q_h\big)^\top c_s,\\
\sum_s p_{h,s}\,(U_h^V c_s)
  &= U_h^V\!\left(\sum_s p_{h,s}\,c_s\right).
\end{aligned}
$$

第一行把旧 key 的上投影挪到了新 query 一侧，同一个头只需变换一次 query。第二行先对所有 $c_s$ 加权求和，再把结果投回 value 空间。两个式子都没有动 softmax。把这种写法叫做矩阵吸收（weight absorption），解码时就可以直接读共享的 $c_s$。

麻烦出在旋转位置编码 RoPE。若在展开后的 key 上旋转，打分中间会夹着一个随旧位置 $s$ 变化的矩阵 $R_s$。这时 $q_h^\top R_s U_h^K$ 无法对所有 $s$ 共用。MLA 把携带位置的部分单独拿出来，每个位置再存一个各头共享的旋转 key $r_s$。省略温度后，得分为

$$
\big((U_h^K)^\top q_h^C\big)^\top c_s + (q_h^R)^\top r_s .
$$

以 $512$ 维 latent 和 $64$ 维旋转 key 为例，一共存 $576$ 个数。统一用 BF16 就是每层每 token 1,152 字节，128K 占 **144 MiB**。它比刚才的 GQA 小，又比那个窄头 MQA 大。这里的 576 是缓存宽度，不能拿来替换原始点积的温度参数。更重要的是，到这一步，计算仍然遍历了整个前缀。

## 2,048 个名额怎么分

### DSA 逐个挑 token

DeepSeek-V3.2 在 MLA 旁边加了一个小的打分器（lightning indexer）。这套 **DSA**（DeepSeek Sparse Attention）为每个旧位置保存一个索引 key，用几个步骤来决定主注意力读哪些 latent{{< cite 1 8 >}}。

对当前 token，索引器的多个查询头分别和同一个索引 key 点积，经 ReLU 后加权求和。每个位置最后只有一个索引分数。

$$
I_{t,s}=\sum_j w^I_{t,j}
\max\!\left(0,(q^I_{t,j})^\top k^I_s\right).
$$

取得分最高的 2,048 个可见位置，所有主查询头共用这份名单。进入主注意力后，每个头再用自己的 query 算一次分数，只在名单内做 softmax。**用来选位置的分数和用来混合 value 的分数各算了一次。**

索引器怎么学会挑位置？V3.2 先保持主注意力稠密，冻结主模型，汇总多个主头的注意力分布，用 KL 散度训练索引器。切到稀疏训练后，监督范围缩到选中的集合内。索引分支的输入停止梯度，主模型用语言建模损失更新。这样训练出来的名单是对多个头需求的折中，某一个头特别在意的位置，排到总榜上未必还在前面。

先按一种缓存格式估算。沿用上节的 BF16 主缓存，再按推理参考代码，给每个 token 加一个 128 维 FP8 索引 key 和一个 FP32 缩放因子，共 132 字节。虽然有 64 个索引查询头，索引 key 只存一份{{< cite 9 >}}。在 128K 下，单层要保留

$$
\underbrace{144\ \mathrm{MiB}}_{\text{MLA}}
+\underbrace{16.5\ \mathrm{MiB}}_{\text{index}}
=160.5\ \mathrm{MiB}.
$$

只要下一次查询还可能选到它，这次落选的主 KV 就不能删。换个问题，生成一步要读多少？参考代码用稠密打分再加掩码来演示选择。下面假设换成只加载入选主 KV 的稀疏内核，每个需要的条目恰好读一次。主分支只需 $2{,}048\times1{,}152$ 字节，也就是 2.25 MiB。索引器却还要扫过 16.5 MiB。加起来 **18.75 MiB**，其中 88% 花在了找位置上。

{{< attention "cache" >}}

图里还可以切换到 FlashMLA 在 Hopper 上采用的主缓存格式。512 个 FP8 数、4 个 FP32 缩放因子，加上保持 BF16 的 64 个 RoPE 分量，共 656 字节{{< cite 10 >}}。主缓存变窄，索引器在单步读取中的占比反倒更高。把每条主 KV 的字节数记作 $b_{\rm main}$，当 $132\,T\ge 2{,}048\,b_{\rm main}$ 时，索引读取量就赶上了主分支。两种格式分别从第 17,874 和第 10,178 个 token 开始满足这个条件。

这也解释了为什么要分开看预填充（prefill）和逐词解码（decode）。对一整段长为 $T$ 的提示，主分支的查询与位置配对数从二次量级降到 $O(Tk)$，但索引器仍有 $O(T^2)$ 个配对。解码一步则是主分支至多看 $k$ 条，索引器扫 $T$ 条。这里算的都是逻辑工作量，实际延迟还取决于 top-k、分散读取和内核实现。

### MSA 把名额花在整块上

把开头的日志再拿出来。峰值学习率旁边常常紧跟着模型规模、全局批量和 warmup 步数。只找到了数字，却没读到它旁边的实验名，未必知道这个数该填进哪一行。连续读取有时很值。

**MSA** 在这里指 MiniMax Sparse Attention。MiniMax-M3 的稀疏层有 64 个主查询头、4 个 KV 头，每组 16 个查询头。索引分支给每组一个 query，各组共享一个索引 key 头。它先给可见 token 打分，取块内最高分作为该块的分数，每组独立选 16 块，其中一块固定给当前位置{{< cite 2 11 >}}。

命中的块会展开。组内每个主查询头对这些块里所有因果可见的 token 单独算权重。若当前块刚写入第一个 token，这一步最多看到 $15\times128+1=1{,}921$ 个位置。到块尾，才有完整的 2,048。不同组可以选不同的旧块。

块怎么打分也很重要。**MoBA**（Mixture of Block Attention）用块内 key 的平均向量和 query 点积{{< cite 12 >}}。只考察聚合规则，假设对两个旧块算出的逐位置点积分别为 $[8,0,0,0]$ 和 $[3,3,3,3]$。只剩一个名额，取最大值会选第一块，取均值则会选第二块。实际模型使用的投影也有差别，这里把它们固定下来，单看一个突出的匹配能不能把整块带进来。

### 一个位置落在块边界上

为了单独看分块的影响，下面把问题缩成 32 个可见位置，每次读 8 个。设一个头在稠密注意力下有 4 个重要位置，未归一化的权重依次为 64、48、32、16，其他位置各为 1。假设索引器已经知道这些权重，先把学习误差排除掉。

{{< attention "selection" >}}

把起点从第 5 格挪到第 7 格，四个数依然挨在一起，却跨过了第 8 格和第 9 格之间的边界。按块读时，远处只能选一块，保住了前两个数和 6 个普通位置，共 $(64+48+6)/188$，也就是 **62.8%**。逐个挑仍能保留 **87.2%**。起点保持在第 7 格，再切换到「每块 1 格」，按块读就只能带回四个数里最重要的那一个。

图中显示的是选中集合 $S$ 在**原稠密分布**里占的概率 $p=\sum_{s\in S}p_s$。为什么要在稠密分布里量？因为选完再归一化，剩下的权重一定加起来等于 1，漏掉了多少已经看不见了。

固定一个头的 Q、K、V，令 $o_S$ 和 $o_{\bar S}$ 分别为保留部分和遗漏部分各自归一化后的输出。当 $0\lt p\lt 1$ 时，有一个很实用的恒等式。

$$
\begin{aligned}
o &= p\,o_S+(1-p)\,o_{\bar S},\\
o-o_S &= (1-p)(o_{\bar S}-o_S).
\end{aligned}
$$

即便漏掉了很多权重，只要两边的 value 均值相近，输出也可能几乎不变。反过来，旧实验和新实验的学习率只差一位小数，少数位置的 value 就可能决定答案。做稀疏化诊断时，我会把每个头保留的概率和输出误差一起看。这个等式适用于同一组打分和 value 上的删选，换成重新训练过的模型，或先把几个 value 合成了一条，就得重新分析。

在 MSA 论文附录 C.1 的短程消融里，固定总预算，块长从 32、64 调到 128，RULER-8K 分数依次为 72.5、72.8、73.8，RULER-32K 则为 66.1、65.3、64.6{{< cite 2 >}}。这两行变化方向相反。上图能构造出跨块的损失，单凭它还不能给真实任务选块长。

### MSA2 压缩的是索引

**MSA2** 让 128 个主查询头共用一份选块结果，每次选 128 个块，每块 16 个 token。每个位置缓存一个 256 维向量，全部维度参与 K，未旋转的 192 维用作 V。更多查询头能复用同一份数据，块就可以做得更小{{< cite 3 >}}。

它每 4 个位置做一次可学习的 Softmax Pool，压缩的是**索引 key**。一个完整的块只剩 4 个索引 key，和 16 个索引查询头两两打分，取其中的最大值给整个块排序。等到主分支真的打开这一块，它读到的依然是 16 个独立的 token 表示。

## 当几个 token 共用一条记录

### CSA 和 HCA 读到的是摘要

假设在第 8,001 个位置写着「峰值」，第 8,002 个位置写着「0.003」。按块选中了这一段，MSA 里的一个头仍可以给「峰值」很低的权重，单独给「0.003」很高的权重。如果先把这一段合成了一条 KV，再交给主注意力，情况就变了。

DeepSeek-V4 把两种压缩力度不同的层交错排列。**CSA**（Compressed Sparse Attention）每 4 个 token 产生一条全局记录，随后用索引器在压缩记录上做 top-k。**HCA**（Heavily Compressed Attention）每 128 个 token 才产生一条，压完以后读全部可见记录，省掉了索引器{{< cite 13 >}}。

一条记录怎么来？把产生它的若干位置记为 $B_i$。对每个通道 $d$，压缩器为每个位置生成内容 $u_{s,d}$ 和门控分数 $z_{s,d}$，加上块内位置偏置 $\beta_{s,d}$。把不同投影分支的下标略去，池化这一步可以写成

$$
C_{i,d}=\sum_{s\in B_i}
\frac{\exp(z_{s,d}+\beta_{s,d})}
     {\sum_{j\in B_i}\exp(z_{j,d}+\beta_{j,d})}\,u_{s,d}.
$$

同一条记录的不同通道可以侧重不同位置。V4 的 CSA 还有重叠，每次前进 4 格，当前块和前一块最多 8 个位置一起参与。HCA 的 128 个位置互不跨块。两者都在写缓存时做这次池化，此时还不知道未来会问哪次实验。等问题来了，主注意力只能给这条全局记录一个权重，无法在它内部重新给「峰值」和「0.003」各分一个权重。

所以 V4 又给每个这样的层保留了最近 128 个位置的未压缩 KV，形成滑动窗口（SWA）。还没完结的块靠它读，刚刚说过的数字也有一条直接通路。参考实现把窗口下标和压缩区下标拼在一起，送进同一次注意力，另外给每个头保留一个参与归一化的 sink。这里的共享还多了一层含义，同一条 KV 向量同时用作 K 和 V{{< cite 14 >}}。

### 什么时候压得更狠，反而读得更多

按 V4-Flash 的配置，把 $T$ 取成 128 的整数倍。只数一个查询头主注意力里的全局条目，先不加双方都有的 128 个窗口位置。

| 可见长度 | CSA 索引打分数 | CSA 读取数 | HCA 读取数 |
| ---: | ---: | ---: | ---: |
| 8K | 2,048 | 512 | 64 |
| 64K | 16,384 | 512 | 512 |
| 128K | 32,768 | 512 | 1,024 |
| 1M | 262,144 | 512 | 8,192 |

CSA 最多读 $\min(T/4,512)$ 条，HCA 读 $T/128$ 条。**两条曲线在 64K 相交。** 到了 128K，HCA 存的全局条目只有 CSA 的 $1/32$，主注意力读的条目却是它的两倍。加上窗口，分别是 1,152 条和 640 条。V4-Pro 把 CSA 上限调到 1,024，交点也跟着移到了 128K{{< cite 13 >}}。

这张表里，1M 取 $2^{20}$。计数单位是条目，压缩区和窗口可能包含来自同一位置的信息。CSA 那 32,768 次索引打分的宽度和主注意力不同，也不能直接把两列相加拿去估延迟。固定压缩率下，HCA 预填充仍有二次项，CSA 的全范围索引也仍有二次项。

再对照一下 **NSA**（Native Sparse Attention）。它也有压缩、选块和窗口，但会利用压缩分支的注意力去挑块，选中分支回到原始 KV，三个分支分别做注意力，再用门控混合输出{{< cite 15 >}}。看架构图碰到一个压缩模块，我会先顺着箭头找 value。压缩结果用来帮忙定位，和最终被加权读出的就是压缩结果，保留下来的细节差很多。

## 这一份 KV 能给几层用

### 减半头维，还是两层共用

前面一直在算一层。把每个 token 的缓存从 8,192 字节减到 4,096 字节，有两个很自然的做法。可以把每层的 KV 头维砍半，也可以维持宽度，让相邻两层共用前一层写下来的 KV。后者叫 Cross-Layer Attention（CLA）。

Brandon 等人在 3B 规模、约 100B 个 SlimPajama token 的从头训练实验里，恰好做了这组比较。表中的字节数是 16 位存储下**整个模型**为一个 token 留下的 KV，WikiText 困惑度越低越好{{< cite 16 >}}。

| 方案 | KV 字节 / token | 困惑度 |
| :--- | ---: | ---: |
| MQA，头维 64 | 8,192 | 12.94 |
| MQA，头维 64，每两层共享 | 4,096 | 12.99 |
| MQA，头维 32 | 4,096 | 13.34 |

同样的缓存预算，保留宽度、减少写入层的方案在这组实验里低了 0.35。这个对照还有一点值得注意。后一个读取层仍要为每个位置产生自己的输出。它沿用了上一层的 K 和 V，上下两层的 query、注意力权重和前馈网络都可以不同。

### YOCO 为什么可以提前退出

**YOCO**（You Only Cache Once）把模型分成上下两段。下半段叫 self-decoder，用门控保留机制（gated retention）或滑动窗口处理序列。每一层在解码时只需留下固定大小的状态。到了中点，用这里的表示 $H$ 一次投影出全局 K 和 V{{< cite 17 >}}。

$$
K_*=\operatorname{RMSNorm}(H)W_K,\qquad
V_*=\operatorname{RMSNorm}(H)W_V .
$$

上半段叫 cross-decoder。每层根据自己的输入生成 query，都去读同一份 $K_*,V_*$，并保留因果掩码。把通道宽度看作常数，设共 $L$ 层，下半段每层留下相当于 $C$ 个位置的状态，缓存规模就从普通全注意力的 $O(LT)$ 变成了 $O(T+LC)$。这里的 Once 指随上下文增长的那份全局 KV，下半段还有自己的状态。

最有意思的是把视线从缓存转到**最后一个位置的依赖关系**。假设提示只有 8 个 token，模型有 8 层。第 8 层在位置 8 的 query 需要第 7 层在位置 8 的输出。它还需要看位置 1 到 8 的 K 和 V。可这些值在第 4 层结束时已经全部就绪。第 7 层在位置 1 到 7 的输出，接下来还有谁要用？

{{< attention "yoco" >}}

顺着这个问题一直追到第 5 层，就能画出图里空下来的长方形。只为生成下一个 token 做预填充，旧位置跑完下半段、写好全局 KV 就可以停。末位置还要穿过整个上半段，才有第一个新 token 的 logits。这个删减由计算依赖保证，和把所有位置都跑完再取末位置，在数学上等价。

如果要给整段提示逐词打分，所有位置都要输出，空白就得填上。之后每生成一个新 token，也仍要跑上下两段，而且上半段每层都要查询全局历史。只存一份 KV，不代表只读一次，也不保证每步解码的耗时减半。

### CSA2 哪些层重选位置

DeepSeek-V4.1-Flash 里有两个容易混在一起的设计。**CED**（Causal Encoder-Decoder）规定上半段的全局 KV 从因果编码器末端的表示投影出来。**CSA2**（Compressed Sparse Attention 2）进一步分配工作，决定哪层写全局缓存，哪层用新的索引 query 重选位置，哪层沿用已经选好的名单{{< cite 18 >}}。

和 V4 的 CSA 相比，CSA2 去掉了压缩块间的重叠和块内绝对位置偏置，索引 key 直接从主 KV 投影得到。模型的前两层只有窗口。剩下的 38 层按下面三种方式工作，每层都自己算主 query 和局部窗口的 KV。

| 模式 | 全局主 KV 与索引 K | 这次查询的 top-k 名单 |
| :--- | :--- | :--- |
| Full | 本层写入 | 本层选择 |
| Reindex | 沿用最近的 Full | 本层重选 |
| Reuse | 沿用最近的 Full | 沿用最近一次选择 |

这里的 Full 指写入和检索两步都做，主注意力依然是稀疏的。可以在下面选第 25 层，再往后走一层，看看第 26 层用的两份数据各自从哪里来。图中从 1 开始数层，配置文件从 0 开始{{< cite 19 >}}。

{{< attention "layers" >}}

40 层里，只有第 3、9、15、21 层写全局 KV。前三份每两个 token 产一条，第 21 层每个 token 产一条。按偶数长度算，整网共存 $3T/2+T=2.5T$ 条全局主 KV，另有配套的索引 key。

这就能复算报告里的 **890 字节**了。主 KV 有 512 维，每 16 维配一个单字节缩放因子，FP4 存储共 $256+32=288$ 字节。索引 key 有 128 维，MXFP4 每 32 维配一个单字节缩放因子，共 $64+4=68$ 字节。全模型平均每个 token 的全局缓存恰好是 $2.5\times(288+68)=890$ 字节，局部窗口另算{{< cite 18 19 >}}。

第 21 层还有一项额外工作。它扫过全部可见位置，选出供自己用的 512 条，同时每 8 个位置取一个最高分，挑出至多 2,048 个块，组成最多 16,384 个位置的候选池。第 25、29、33、37 层只在这个池里重选各自的 512 条。第 26 层用第 21 层的 KV 和第 25 层的名单，再按自己的主 query 分配权重。

于是「没被第 21 层选中」有了两种含义。一个位置只要留在候选池里，即使不在最初的 512 条内，第 25 层仍有机会找回来。要是整个块都落选了，这次查询后续的解码器全局索引就找不回它。两种遗漏要分开统计。

还有一个和 YOCO 不同的边界。CED 上半段的**局部** KV 来自各层自己的隐藏状态。多层窗口叠起来，最后一层能间接依赖比一个窗口更早的位置。V4.1-Flash 在预填充时只把最后 128 个位置送入解码器回放，截断更早的局部依赖。报告把它称为 SWA Bounded Replay，并明确说明这是近似重建{{< cite 18 >}}。YOCO 原始结构跳过旧位置的上半段，则根本没有这条局部依赖。

## 回到那 16 个学习率

如果日志检索出了错，我会保留同一份输入，先把那 16 行分别放到块中间和块边界，再把问题从「找出峰值」改成「找出峰值和同一行的批量」。有了这两组变化，就可以分几步定位信息在哪儿丢了。

**先看写入。** 对 MHA、GQA、MQA，查 KV 头数和头维。对 MLA，查 latent 和旋转 key。对 CSA、HCA，还要看那一行在离开窗口后，是否只剩下压缩表示。可以把同一行移回窗口，检验模型对逐 token 细节的依赖。

**再看检索。** 对 DSA、MSA 和 MSA2，分别记录目标位置有没有入选、每个头保留了多少稠密注意力概率，以及输出向量变了多少。对 CSA2，先查候选池，再查最后的 512 条。目标从未进入候选池时，单独改后续层的排序解决不了问题。

**最后看成本。** 把全请求驻留的 KV、单步扫过的索引、主注意力实际选择的条目分开报。比较 YOCO 这类结构时，还要说明是生成首词、连续解码，还是给整篇日志打分。即使选择完全相同，用 FlashAttention 这样的分块算法，也能通过改变片上存储和显存之间的数据搬运来改变速度{{< cite 20 >}}。

开头的 2,048 只规定了一个头最后能拿到多少位置。从一条日志写入缓存，到被某一层读回来，中间每一次合并、挑选和复用，都决定了这 2,048 个位置里究竟有什么。

<details class="technical-note">
<summary>参考文献与实现（20 项）</summary>

{{< references >}}

</details>

## 引用本文

{{< cite_article >}}
