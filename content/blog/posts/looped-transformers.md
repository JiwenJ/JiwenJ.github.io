---
title: "Looped Transformer：第二轮到底在算什么？"
date: "2026-12-31T00:00:00+08:00"
lastmod: "2026-12-31T00:00:00+08:00"
author: ["Jiwen Jiang"]
description: "同一组权重执行两次，模型能接着上一次的结果往下算吗？从一组看似矛盾的对照说起。"
summary: "为什么 LoopTitan 删掉第二轮会明显变差，换成同样深的独立层重新训练却表现相近？从这组对照看权重共享、跨轮推理和 KV 缓存。"
tags: ["Looped Transformers", "Recurrent Depth", "Optimization", "Pretraining", "Inference"]
categories: ["Deep Learning"]
draft: false
math: true
isCJKLanguage: true
ShowToc: true
TocOpen: false
citationKey: "jiang2026loopedtransformers"
citationUrl: "https://jiwenj.github.io/blog/posts/looped-transformers/"
references:
  - id: 1
    title: "LoopTitan: What Does Parameter Revisit Buy a Mixture-of-Experts?"
    authors: "Zichen Tian, Yudong Lu, Xuansheng Wu et al."
    source: "arXiv:2611.34821v1，图 1–2、表 1、附录 D"
    url: "https://arxiv.org/abs/2611.34821v1"
  - id: 2
    title: "Universal Transformers"
    authors: "Mostafa Dehghani, Stephan Gouws, Oriol Vinyals, Jakob Uszkoreit, Łukasz Kaiser"
    source: "ICLR 2019，arXiv:1807.03819v3，§2"
    url: "https://arxiv.org/abs/1807.03819v3"
  - id: 3
    title: "Scaling up Test-Time Compute with Latent Reasoning: A Recurrent Depth Approach"
    authors: "Jonas Geiping, Sean McLeish, Neel Jain et al."
    source: "arXiv:2502.05171v2，§3–4"
    url: "https://arxiv.org/abs/2502.05171v2"
  - id: 4
    title: "Introducing Inkling 2 Mini"
    authors: "Thinking Machines Lab"
    source: "2026-11-20，Architecture and training"
    url: "https://thinkingmachines.ai/news/inkling-2-mini/"
  - id: 5
    title: "Inkling 2 Mini Model Card"
    authors: "Thinking Machines Lab"
    source: "2026-11-20，Architecture type 与 Parameters"
    url: "https://thinkingmachines.ai/model-card/inkling-2-mini/"
  - id: 6
    title: "SGLang and Miles Add Day-0 Support for GLM-5.4"
    authors: "SGLang & Miles Team"
    source: "2026-12-23，图 1–2"
    url: "https://www.sglang.io/blog/glm-5.4-day0-support"
  - id: 7
    title: "Dory2.0 4B: A Looped Language Model That Teaches Itself"
    authors: "Faisal Ladhak, Shantanu Acharya, Adi Renduchintala et al."
    source: "NVIDIA，2026-12-22，图 1–5、图 8"
    url: "https://research.nvidia.com/labs/nemotron/dory2.0/"
  - id: 8
    title: "Scaling Looped Language Models: Regularization and Efficiency in Depth"
    authors: "Boyi Zeng, Jianyu Wei, Bo Yang et al."
    source: "arXiv:2612.13385v1，§2–4、附录 E"
    url: "https://arxiv.org/abs/2612.13385v1"
  - id: 9
    title: "How Much Is One Recurrence Worth? Iso-Depth Scaling Laws for Looped Language Models"
    authors: "Kristian Schwethelm, Daniel Rueckert, Georgios Kaissis"
    source: "arXiv:2604.21106v4，图 1、附录 G.5"
    url: "https://arxiv.org/abs/2604.21106v4"
  - id: 10
    title: "SMELT: Scaling Laws for Compute-Matched MoE Looped Transformers"
    authors: "Shaowen Wang, Ge Zhang, Kairong Luo et al."
    source: "arXiv:2609.01343v3，论文第 11 页"
    url: "https://arxiv.org/abs/2609.01343v3"
  - id: 11
    title: "Reasoning with Latent Thoughts: On the Power of Looped Transformers"
    authors: "Nikunj Saunshi, Nishanth Dikkala, Zhiyuan Li, Sanjiv Kumar, Sashank J. Reddi"
    source: "ICLR 2025，arXiv:2502.17416v1，定理 5.4"
    url: "https://arxiv.org/abs/2502.17416v1"
  - id: 12
    title: "Do Loops Count as Reasoning Steps? On the Nature of Recurrence in Pretrained Looped Language Models"
    authors: "Siqi Zhu, Zhanyang Jin, Suozhi Huang, Jiaxuan You"
    source: "arXiv:2612.25599v1，§3、图 2–3"
    url: "https://arxiv.org/abs/2612.25599v1"
  - id: 13
    title: "Depth Without Composition: Why Pretrained Looped Language Models Fail Latent Two-Hop Reasoning"
    authors: "Ramraj Chandradevan, Sayontan Ghosh"
    source: "arXiv:2612.17704v1，§5.1–5.3、图 5"
    url: "https://arxiv.org/abs/2612.17704v1"
  - id: 14
    title: "From Weight Sharing to Circuit Reuse: Enabling Silent Serial Computation in Looped Transformers"
    authors: "Boxuan Jiang, Lingyu Li, Yan Teng, Xia Hu"
    source: "arXiv:2612.46180v1，§5、表 1"
    url: "https://arxiv.org/abs/2612.46180v1"
  - id: 15
    title: "Shared Weights, Selected Computations: How Looped Transformers Route What Each Loop Does"
    authors: "Jiaju Wu, Yi Hu, Muhan Zhang"
    source: "arXiv:2609.39892v1，图 2、§5"
    url: "https://arxiv.org/abs/2609.39892v1"
  - id: 16
    title: "LoopTitan #211：按部件原始梯度值"
    authors: "LoopTitan 项目"
    source: "公开诊断记录，M3-Muon，五个检查点"
    url: "https://github.com/datamllab/LoopTitan/issues/211#issuecomment-6847548706"
  - id: 17
    title: "Loop-μP: Residual Scaling and Hyperparameter Transfer in Looped Transformers"
    authors: "Shaowen Wang, Bingrui Li, Tansheng Zhu et al."
    source: "arXiv:2606.18524v3，表 1、图 4"
    url: "https://arxiv.org/abs/2606.18524v3"
  - id: 18
    title: "Truncate or Not? A Scaling Study of Looped Transformers with Truncated Backpropagation"
    authors: "Xuyuan Xiong, Siyu Chen, Zihan Shao et al."
    source: "arXiv:2610.26030v2，§5–6"
    url: "https://arxiv.org/abs/2610.26030v2"
  - id: 19
    title: "Deeper Backpropagation or More Updates? Training Looped Language Models Across Budgets"
    authors: "Jiarun Shen, Xiao Li"
    source: "arXiv:2610.38422v1，表 1、图 2"
    url: "https://arxiv.org/abs/2610.38422v1"
  - id: 20
    title: "Scaling Latent Reasoning via Looped Language Models"
    authors: "Rui-Jie Zhu, Zixuan Wang, Kai Hua et al."
    source: "arXiv:2510.25741v6，§3.2–3.4"
    url: "https://arxiv.org/abs/2510.25741v6"
  - id: 21
    title: "Mixture-of-Recursions: Learning Dynamic Recursive Depths for Adaptive Token-Level Computation"
    authors: "Sangmin Bae, Yujin Kim, Reza Bayat et al."
    source: "arXiv:2507.10524v3，§2.2、图 2"
    url: "https://arxiv.org/abs/2507.10524v3"
  - id: 22
    title: "Good Readers Can Be Poor Writers: KV Cache Reuse in Looped Language Models"
    authors: "Mengqi Li, Xiao Li"
    source: "arXiv:2612.41143v1，附录 D.9、表 D.12"
    url: "https://arxiv.org/abs/2612.41143v1"
  - id: 23
    title: "Does Looping Really Reduce Chain-of-Thought Length in Reasoning LLMs?"
    authors: "Xiaoyang Chen, Zefeng He, Xinyu Zhang et al."
    source: "arXiv:2612.45939v1，表 1、图 3"
    url: "https://arxiv.org/abs/2612.45939v1"
  - id: 24
    title: "Teaching Pretrained Language Models to Think Deeper with Retrofitted Recurrence"
    authors: "Sean McLeish, Ang Li, John Kirchenbauer et al."
    source: "arXiv:2511.07384v1，§4.2、图 3"
    url: "https://arxiv.org/abs/2511.07384v1"
---

整理 [Awesome-Loop](https://github.com/JiwenJ/Awesome-Loop) 时，我注意到 LoopTitan 的表 1 和附录 D.2 里，有两组数字放在一起读很有意思{{< cite 1 >}}。

拿一个训练好的两轮混合专家模型（MoE），跑完第一轮就跳到末尾的三层和输出头。在用 Muon 训练的版本上，测试损失上升了 **120.9 mBPB**。看起来第二轮非常重要。

再看同一篇论文的表 1。作者重新训练了一个同样深、但中间各层都有独立权重的模型。按相近的参数、计算量和 KV 缓存预算来比，循环模型的测试损失反而高了 **0.6 mBPB**，差距在两倍标准误以内。这里 1 mBPB 等于每字节 0.001 比特，损失越低越好。

这两件事可以同时成立。一个按两轮训练的模型，已经把一部分工作留到了第二轮。如果从训练第一天就给模型同样多的计算机会，**第二轮非得和第一轮共用一组权重吗？**

再追问一步，两轮确实共用权重时，第二轮是在接着第一轮的结果往下算，还是重新读了一遍题，把原来的答案说得更有把握了？

## 一组权重，几次计算

普通自回归模型每生成一个 token，也会再调用一遍 Transformer。这里说的 Loop 发生得更早。模型还没输出下一个 token，就已经把中间某一段网络执行了好几遍。这样的模型通常称为 **Looped Transformer**，反复执行的次数决定了它在深度方向上能做多少次串行计算。整个过程可以写成

$$
\begin{aligned}
e &= P(x_{1:n}),\\
h_0 &= \operatorname{Init}(e),\\
h_r &= F_\theta(h_{r-1},e,r),\quad r=1,\dots,R,\\
p(x_{n+1}\mid x_{1:n})&=\operatorname{softmax}(C(h_R)_n).
\end{aligned}
$$

$P$ 是只执行一次的前段，$F_\theta$ 是反复调用的共享块，$C$ 是后段和输出头。$h_r$ 可以包含整个序列的表示。为了把不同架构写在一起，这里给 $F$ 留了原始输入 $e$ 和轮次 $r$ 两个入口，具体模型可以只用其中一个，也可以都不用。

Universal Transformer 很早就把这种区别画清楚了。同一轮内，多个位置可以并行更新。沿着深度方向，下一轮要等上一轮的状态算完{{< cite 2 >}}。共享省下了存储权重的空间，这段串行依赖仍然存在。

### 从物理层数到执行深度

假设前段、中段、后段分别有 $a,b,c$ 层，中段权重完全共享。把第一次执行也算一轮，就有

$$
L_{\rm stored}=a+b+c,\qquad
L_{\rm exec}=a+Rb+c.
$$

拿 Inkling 2 Mini 来看。前六层负责把输入变成中间表示，中间十二层跑三轮，最后六层读出结果。它有 24 层权重，每个 token 却要经历 48 次层计算。模型卡给出的单轮激活参数量约为 3.4B，额外两轮各增加约 1.0B 的参数调用量。把模型称作 3.4B active 或 5.4B active，差别就在这里{{< cite 4 5 >}}。

{{< loop_figure "depth" >}}

图中的四个模型都能画成前、中、后三段，但每轮能读到的信息、能改动的状态各有不同。

**Huginn** 用两层前段得到输入表示 $e$，从随机状态出发，把 $e$ 和上一轮状态一起交给四层共享块，最后用两层后段读出结果。以 32 轮为例，执行深度是 $2+4\times32+2=132$。前段的结果每一轮都在，模型不用靠几十轮传递才能重新看到题目{{< cite 3 >}}。

**Inkling 2 Mini** 让每轮都从前段结果出发，后两轮额外读取上一轮两个中间块的输出。作者把这部分信息称为 message。门控初始时关闭这条通路。若各轮其余输入相同、计算确定，重复执行就会给出同样的结果。打开门以后，后面的轮次才有机会利用前一轮留下的区别{{< cite 4 >}}。

**GLM-5.4** 的 28 层 MoE 核心执行两遍。第二遍用的仍然是同一套路由器和专家权重，但路由器读到的向量已经改变。第一遍去过的专家，第二遍未必还会去。SGLang 在实现里把 78 层权重展开成 106 个执行位置，分别管理每次调用的状态{{< cite 6 >}}。

**Dory2.0** 把更新幅度也交给了模型。记这一轮共享块给出的候选状态为 $u_r$，则

$$
h_r=h_{r-1}+\beta_r\odot(u_r-h_{r-1}).
$$

$\beta_r$ 可以随 token 和通道变化。系数接近零时保留旧状态，接近一时采用新状态。这个门控发生在候选状态算出之后，所以小步更新本身不会省掉这一轮的前向计算{{< cite 7 >}}。

### 共享哪一部分，按什么顺序执行

即便只有两层 $A,B$，各用两次也至少有两种排法。按执行先后写出来，整段循环是 $A,B,A,B$，逐层重复是 $A,A,B,B$。两种排法都存两层、都算四次。但在第一种排法里，$A$ 第二次能读到 $B$ 的输出，第二种排法里不行。

可以取 $A(x)=x+1$、$B(x)=2x$，从零出发手算。

| 排法 | 第一次 | 第二次 | 第三次 | 第四次 |
| --- | ---: | ---: | ---: | ---: |
| $A,B,A,B$ | 1 | 2 | 3 | 6 |
| $A,A,B,B$ | 1 | 2 | 4 | 4 |

这个例子只说明顺序会改变函数。实际模型中，MiMiMo 团队也做了这个对照。他们从一个约 700B 的 MoE 出发，把其中 22 层执行两次。在 67B tokens 的同一微调进度上，逐层重复和整段循环相对原模型的验证损失分别降低 0.027 和 0.053。逐层重复实验到这里便停止了{{< cite 8 >}}。

更有意思的做法是只共享专家。在这 22 层里，专家占了约 98% 的参数。保留一套专家，给两轮各自的注意力、路由器和归一化参数，就能让每一轮独立决定去哪里读、找哪个专家。代价是多少？看论文里完成 87B tokens 智能体轨迹微调的几组结果{{< cite 8 >}}。

| 方案 | 每 token 执行层数 | 新增参数 | 验证损失 |
| --- | ---: | ---: | ---: |
| 原模型 | 47 | 0 | 0.643 |
| 整段共享 | 69 | 0 | 0.582 |
| 只共享专家 | 69 | 5.3B | 0.571 |
| 整段复制后独立训练 | 69 | 271B | 0.573 |

最后两行最值得比。只共享专家的版本多存了约 0.74% 的参数，整段复制多存了约 38%。两者验证损失接近，三项智能体评测也各有高低。这是已有模型在大量重复轨迹上微调的结果。同篇论文在较小模型上从头训练时，整段共享反而在重复数据来源的验证集上占优。初始化从哪里来，会影响该共享哪些部件。

## 多算一遍，值多少参数

假设两轮共享的模型比单轮强，我们至少可以提出三种解释。它可能只是多算了一遍，可能是共享带来的约束改善了泛化，也可能是为了塞进同一预算而改动的宽度、专家粒度和残差倍率更合适。要拆开这几件事，先得说明比较时固定了什么。

| 保持不变的条件 | 变化的部分 | 能回答的问题 |
| --- | --- | --- |
| 同一份权重 | 推理轮数 | 这个检查点能否利用额外计算？ |
| 同样的执行路径 | 两次调用共享，或各用一份独立权重 | 相同计算下，共享要付出多少容量代价？ |
| 存储、每 token 计算、KV 预算都相近 | 允许重分配宽度、层数和专家数 | 这份资源交给哪套结构更合算？ |

### 执行深度相同，容量等价吗

Schwethelm 等人固定执行深度，把共享段的轮数取为 1、2、4、8。用 $N_{\rm once}$ 表示只执行一次的参数量，$N_{\rm rec}$ 表示共享段存储的参数量。他们用下面的等效参数量去拟合验证损失{{< cite 9 >}}。

$$
N_{\rm eff}=N_{\rm once}+R^\varphi N_{\rm rec}.
$$

如果 $\varphi=1$，共享块跑四遍，在这条拟合曲线里就值四份独立参数。若 $\varphi=0$，多跑三遍也没有增加等效容量。论文的基础配置得到 $\varphi=0.46$，因此 $4^{0.46}\approx1.89$。只看共享段，**存一份，算四次，按验证损失折算约值 1.89 份**。

这里的「等效」只针对拟合的验证损失。作者在附录 G.5 中举例，四轮的 410M 模型，验证损失相当于约 580M 的非循环模型，训练计算量则接近 1B 的非循环模型。换用截断反传或跨轮 Hyper-Connections，拟合指数又分别变成 0.38 和 0.65。拿一个指数去估算任意架构的能力，会漏掉跨轮连接和训练方式的影响。

### 为什么 SMELT 和 LoopTitan 可以同时成立

SMELT 把中间一半层执行两轮，同时调整网络形状，尽量匹配每 token FLOPs、非嵌入参数量和 KV 缓存。作者在四个规模上分别拟合循环与普通 MoE 的损失曲线。按拟合的计算最优前沿，在论文讨论的预算和稀疏度范围内，达到相同损失预计能省下 6.8% 到 18.0% 的训练 FLOPs{{< cite 10 >}}。这是整套配方的收益。

LoopTitan 接着问，如果把这套配方中的深宽比、残差倍率等选择也给不共享的模型，还剩多少差距？它的关键对照可以用一个乘法看懂{{< cite 1 >}}。

- 循环模型的中段有 6 层，每层 88 个专家，执行两轮。
- 独立权重模型的中段有 12 层，每层 44 个专家，每层执行一次。

两边都存 $6\times88=12\times44=528$ 个中段专家，都执行 12 次中段层计算，每次路由到 8 个专家。前后再各加三层，两边都是 18 层的执行深度。独立模型多了六套注意力，参数总量约多 1.1%。各层可选专家数也改变了，所以这个对照衡量的是给定预算下两种组织专家的方式。

回到开头。以 1.3B 非嵌入参数、5B 训练 tokens 的三种子均值为例，损失差都按「循环模型减对照」计算。负数表示循环模型更好。

| 对照 | AdamW（mBPB） | Muon（mBPB） |
| --- | ---: | ---: |
| 原始 12 层 MoE | −6.3 | −3.2 |
| 匹配后的 18 层独立模型 | +0.7 | +0.6 |

第二行的差值都在两倍标准误之内，换种子还会变号。可以说这组比较里，独立模型保留了大部分配方收益。至于开头删掉第二轮损失上升 120.9 mBPB，那是在同一份权重上突然提前读出，模型没有机会重新分配工作。**提前读出测的是依赖性，重新训练对照测的是可替代性。** 它们回答了不同的问题。

## 第二轮有没有用上第一轮的答案

假设有两张表，第一张把名字映射到城市，第二张把城市映射到国家。小林住在里昂，小周住在大阪。现在问模型「小林住在哪个国家？」

如果模型真的分两轮做这件事，我们希望看到第一轮得到「里昂」，第二轮以「里昂」为查询，得到「法国」。但只看最后一个词，模型也可能把「小林」和「法国」直接关联起来，或者前两轮都在做同一次检索，第二轮只是提高了置信度。

### 从中间状态读出来，和模型自己用起来

Saunshi 等人在定理 5.4 中给出了一个构造。给定输入长度和 $m$ 步思维链，可以额外提供 $m$ 个占位位置，增加少量层、注意力头和表示维度，用 $m$ 轮循环模拟原模型的输出{{< cite 11 >}}。这个结果说明这种计算可以在网络内部实现。要知道预训练实际学到了什么，还要看隐藏状态之间如何传递信息。

最直接的观察是给每一轮都接上读出头。Zhu 等人让不同模型各自回答 48 道 GSM8K 题，再沿解答的每个 token 检查逐轮预测。作者把首选 token 不变、概率升高且分布熵降低的情况称为「细化」。在后续轮次中，细化占 42% 到 68%，首选 token 发生变化的占 3% 到 22%{{< cite 12 >}}。这是多个模型和轮次的取值范围，剩下的位置不满足这两种判据。

这个统计本身有两面。第一名没变，隐藏状态仍可能写入后面生成要用的信息。第一名变了，也可能只是换了一个近义词。要判断「里昂」到底有没有发挥作用，可以进一步看**换掉第一轮结果后，第二轮会跟着什么走**。

Chandradevan 和 Ghosh 在 Ouro 上先挑出这样的题目，两条单独的事实模型都能答对，合在一起问则未必。然后把第二个关系相同、中间实体和最终答案都不同的题目配成 A、B 两道。把 B 的部分隐藏状态移到 A，再让余下轮次正常运行。以两种规模的四轮模型为例，作者在相同的等长问题对上比较了两种替换{{< cite 13 >}}。

| 在轮次边界替换的内容 | 最终首选变成 B 的答案 |
| --- | ---: |
| 只换最后一个位置的状态 | 至多 1.8% |
| 换前缀各位置的状态，保留最后一个位置 | 40%–49% |

对应上面的例子，若只把最后一个位置从小林那题换成小周那题，模型很少改答「日本」。换掉题目其余位置的表示，答案反而经常跟着变。论文中的真实样本是 TwoHopFact 的 114 对和 140 对题目。这说明在这组问题和干预位置上，后续计算强烈依赖前缀。它也提醒我们，**只探测最后一个位置，很容易把「没从这里传」误读成「没有跨轮传递」。**

### 一个更强的检验，换掉接收答案的表

回到小林和小周。假设直接把小周那题的状态搬过来，模型答了「日本」。这依然有歧义，传过来的可能是中间结果「大阪」，也可能是已经算好的最终答案「日本」。

现在把第二张表改成一份临时编号表。接收方的表里，里昂对应 4，大阪对应 7。提供状态的那道题上，大阪对应 9。替换状态后，三种答案就能区分三条路径。

| 读出的数 | 一种可能的计算路径 |
| --- | --- |
| 4 | 仍沿用接收方原来的城市 |
| 9 | 直接复制了提供方的最终答案 |
| 7 | 取到提供方的城市，再用接收方的表查了一次 |

这个城市例子是为了说明干预逻辑。Jiang 等人把类似的设计用在了算术和查表的交替任务中{{< cite 14 >}}。他们区分了三个条件。运算所需的网络部件要在共享段里，第一次运算要足够早地发生，写出的状态还要能被下一轮读懂。

在 Nanbeige4.2-3B 的一个 60 题诊断中，给第一轮注入一个从校准样本估计的方向后，第一轮可直接读对的算术结果从 6 道增至 42 道。**多读出了 36 个正确的中间答案，后面的查表却仍然只对了 9 道。**

同一篇论文另用经过可变轮次续训的 Base v2，冻结主干，在轮与轮之间训练一个共享的低秩映射 Relay。对于「算术、查表、再算术、再查表」的四步任务，准确率从 10.0% 升到 80.8%。在 120 对题目的替换检验里，只移植第三轮结束时答案位置的向量，得到「提供方的中间值在接收方表中对应的答案」的比例从 1.7% 升到 68.3%，直接复制提供方最终答案的比例为 2.5%{{< cite 14 >}}。

这才是上面那个「7」所代表的证据。还要注意，四步任务属于 Relay 见过的训练长度。把链条延到五步、六步，准确率分别降到 34.2% 和 20.8%。学会在一个边界传递结果，距离把同一套算法稳定地执行任意多次，还有很长一段路。

另一项图游走研究也观察到，同一个共享块有时前进一个节点，有时前进两个，有时停在已经找到的目标上。只修改进入共享块的状态，就能改变下一次转移，替换注意力模式还能恢复一部分这种效果{{< cite 15 >}}。从函数的角度看，这很自然。参数 $\theta$ 一样，输入 $h_{r-1}$ 不一样，激活的通路也会不同。

## 训练时，梯度怎样穿过两轮

### 一份权重，两次贡献

先考虑最简单的两轮网络，只有一个最终损失。把两次调用的权重暂时写成数值相同的两个变量，

$$
\begin{aligned}
h_1&=F_{\theta_1}(h_0),\\
h_2&=F_{\theta_2}(h_1),\\
\mathcal L&=\ell(h_2).
\end{aligned}
$$

用 $J_r$ 表示第 $r$ 次调用对输入状态的雅可比矩阵，$B_r$ 表示这一次调用对局部权重的偏导。先从最后往前传，再把两个位置写给权重的贡献相加。

$$
\begin{aligned}
d_2 &= \nabla_{h_2}\ell,\quad d_1=J_2^\top d_2,\\
G_2 &= B_2^\top d_2,\quad G_1=B_1^\top d_1,\\
\nabla_\theta\mathcal L&=G_1+G_2.
\end{aligned}
$$

最后一行是在 $\theta_1=\theta_2=\theta$ 处求值。最容易漏掉的是 $G_1$ 里的 $J_2^\top$。第一轮之所以有梯度，正是因为它写出的状态改变了第二轮的结果。把 $h_1$ 从计算图中断开，在这个例子里就只剩 $G_2$。给第一轮额外接一个损失，求的又是另一个目标。

对一层线性变换，若输入按行堆叠，$Y_r=X_rW^\top$，记 $D_r=\partial\mathcal L/\partial Y_r$，则第 $r$ 次调用对矩阵的贡献为 $G_r=D_r^\top X_r$。这也给出了一个很实用的区分。

- $\|h_r-h_{r-1}\|$ 量的是前向过程中状态改了多少。
- $\|D_r\|$ 量的是损失对这一次输出有多敏感。
- $\|D_r^\top X_r\|$ 才量到这一次调用写给权重的梯度有多大。

不妨把矩阵缩成一个数。取 $x=1$，共享权重 $w=2$，两轮分别得到 $h_1=wx=2$、$h_2=wh_1=4$。设 $\mathcal L=(h_2-3)^2/2$。从后往前算，$d_2=1$，$d_1=w d_2=2$。于是

$$
G_1=d_1x=2,\qquad G_2=d_2h_1=2.
$$

第二轮的前向改变量是第一轮的两倍，输出梯度是第一轮的一半，两轮权重梯度贡献却完全相等。把共享权重直接代进 $\mathcal L=(w^2-3)^2/2$ 求导，在 $w=2$ 处同样得到 4。

### LoopTitan 的第二轮到底有多大

LoopTitan 附录 D.2 报告第二轮的残差更新范数是第一轮的 1.76 到 2.61 倍{{< cite 1 >}}。这个数字说的是上面第一种量。要判断第二轮是否主导参数更新，可以直接看项目公开的[分轮梯度原表](https://github.com/datamllab/LoopTitan/issues/211#issuecomment-6847548706){{< cite 16 >}}。

下表取 M3-Muon 这组配置。前两列数值是各部件的 $\|G_2\|_F/\|G_1\|_F$，最后一列是专家两份梯度的余弦。每个检查点使用 64 条长度为 4,096 的验证序列，按部件合并各层的权重梯度来统计。

| 更新步 | 注意力范数比 | 专家范数比 | 专家余弦 |
| ---: | ---: | ---: | ---: |
| 477 | 0.662 | 0.645 | 0.495 |
| 954 | 0.743 | 0.638 | 0.391 |
| 1,908 | 0.725 | 0.542 | 0.236 |
| 3,339 | 0.769 | 0.436 | 0.180 |
| 4,769 | 0.705 | 0.509 | 0.143 |

最后一个检查点，专家的两份梯度范数分别约为 0.02589 和 0.01318。第二份约为第一份的一半，两份方向也已经接近正交。这个结果和前向更新变大完全可以同时发生。它来自固定验证样本上的诊断，不能由此推出每个专家、每个训练步都如此。

再看优化器实际收到的梯度。记 $a=\|G_1\|_F$，$b=\|G_2\|_F$，$\rho$ 是两份梯度的余弦，便有

$$
\|G_1+G_2\|_F^2=a^2+b^2+2ab\rho.
$$

即便 $a=b$，同向时总范数是 $2a$，正交时是 $\sqrt 2a$，反向时可以为零。只知道轮数翻倍，无法决定学习率应该除以 2 还是除以 $\sqrt 2$。再经过动量和 Muon 的矩阵正交化，分轮方向对实际更新的贡献还会变化。这里的 M3 用 Muon 更新专家和注意力矩阵，路由器与归一化参数由 AdamW 更新，具体可对照[统计脚本](https://github.com/datamllab/LoopTitan/blob/207000e38c190b6ea9f354aa2ba350048c8aea06/scripts/visit_gradients.py#L163-L205)和[优化器分组](https://github.com/datamllab/LoopTitan/blob/207000e38c190b6ea9f354aa2ba350048c8aea06/src/moeloop/optim.py#L7-L20)。

这也和[μP 笔记里的共享权重问题](/blog/posts/mup/#mup-loop)有关。Loop-μP 在宽度不变时，把独立层数倍率记作 $m_L$、轮数倍率记作 $m_R$。注意力和前馈残差分支的倍率是 $m_L^{-1/2}m_R^{-1}$，隐藏矩阵的 AdamW 学习率倍率是 $m_L^{-1/2}$。固定独立层数增加轮次，作者缩小的是每次写入残差流的幅度，学习率没有再除以轮数{{< cite 17 >}}。这套迁移规则有自己的参数化和训练条件，换成固定半径的 [MuonH](/blog/posts/hyperball/)，还需要看矩阵实际转过的角度。

### 向前算几轮，向后传几轮

记前向执行 $R$ 轮，反向只保留最后 $K$ 轮，$1\le K\le R$。若每轮前向成本为 $F$、反向成本为 $B$，共享段的训练成本近似为

$$
C_{\rm core}(R,K)=RF+KB.
$$

用常见的粗略估计 $B\approx2F$，向前算四轮、向后传一轮，和向前算两轮、向后完整传两轮，都是约 $6F$。两者用同一份参数，读相同数量的 token，但后者每次调用都收到直接的权重梯度。这个等式忽略了重计算、通信和首尾段成本，实际耗时还得看实现。

Huginn 的主配置会抽取不同的前向轮数，最多反传八轮。它每轮都把前段表示 $e$ 注入共享块。因此，即便早期状态的梯度链被截断，后几轮仍然有直接连回前段的路径{{< cite 3 >}}。只写「截断到八轮」还不能还原完整的计算图。

读截断反传的论文，我会先找出作者允许调整哪些变量。

**前向轮数也能减。** Xiong 等人联合改变模型大小、训练 token 数和前后向轮数。他们在近 600 次训练上拟合的规律偏向减少前向轮数，把保留的每轮都完整反传。相同计算量的直接对照也支持这一取舍{{< cite 18 >}}。

**前向轮数分布已经定了，节省时间可以多做更新。** Shen 和 Li 的 144M 模型提供了另一种比较。下表取自论文表 1，三组使用相同的三个种子，测试时都跑 16 轮，测试 NLL 越低越好{{< cite 19 >}}。

| 反传窗口 | 更新次数 | 相对耗时 | 测试 NLL |
| --- | ---: | ---: | ---: |
| 4 轮 | 4,096 | 0.8208 | 3.2937 |
| 8 轮 | 4,096 | 1.0000 | 3.2700 |
| 4 轮，用省下的时间多训练 | 4,986 | 1.0015 | 3.2523 |

前两行读了相同的训练数据，八轮反传学得更好。对比后两行，四轮反传多做了 890 次更新，完整训练日程也随之拉长，在这档预算下反而领先。把预算扩大到四倍，这个优势在四个配对种子上都缩小了，最终谁领先则因种子而异。

## 怎样给已有模型加一轮

直接把已有模型的中间块再执行一次，输出会从 $C(F_\theta(e))$ 变成 $C(F_\theta(F_\theta(e)))$。原先后段一直在读第一种状态。即便每个矩阵都从同一份检查点加载，后段看到的输入分布已经变了。

如果想在预训练后期接入第二轮，一个很具体的设计目标是，**切换的那一步，给后段的表示保持不变。** 可以先考虑下面这个简化的标量门控。记第一轮的结果为 $h_1$，第二轮提出的候选为 $u_2=F_\theta(h_1)$。

$$
h_2=h_1+g(u_2-h_1).
$$

当 $g=0$ 时，$h_2=h_1$。只看这条新增路径，把门 $g$ 当作独立参数，设 $d_2=\nabla_{h_2}\mathcal L$，有

$$
\frac{\partial\mathcal L}{\partial g}
=\langle d_2,u_2-h_1\rangle,\qquad
\nabla_{u_2}\mathcal L=g\,d_2.
$$

因此门刚打开前，第二次调用通过候选分支写给权重的直接梯度为零，门参数本身却可能有梯度。第一次调用仍在更新同一份权重。这里还有个实现细节，如果 $g=\operatorname{sigmoid}(a)$，把 $a$ 初始化为零得到的是 $g=0.5$。要精确保持原函数，得检查**实际乘到残差上的值**到底是不是零。

真正的训练配方还要解决另一件事。希望同一份模型既能跑一轮又能跑四轮，就要在训练中照顾浅层出口。McLeish 等人把平均轮数做成一条逐步上升的课程{{< cite 24 >}}。[课程学习那篇文章](/blog/posts/curriculum-learning/)里调的是每批读哪些数据，这里还可以调每批执行多少轮。

Dory2.0 给出了一个完整的例子。前 3.5T tokens 只跑一轮，后 3.5T 才进入混合深度训练。切换时加入的条件模块经过专门的零初始化，使新增轮次起初保留前一轮状态。之后每个微批次从 1 到 4 轮均匀抽取一次，让轮换的 10% 数据并行进程始终跑一轮，其余进程采用抽中的轮数。梯度合并后，深轮次更新也会包含单轮的训练信号{{< cite 7 >}}。

为什么团队报告的层执行成本只增加约 31%？前半程每个 token 执行 52 层。后半程按上述规则，平均轮数和层数为

$$
\begin{aligned}
\mathbb E[R]&=0.1+0.9\times2.5=2.35,\\
\mathbb E[L_{\rm exec}]&=28+24\times2.35=84.4.
\end{aligned}
$$

两段 token 一样多，全程相对单轮的层执行次数就是 $(52+84.4)/(2\times52)\approx1.31$。这是按层次数复核作者的估计。不同层的开销不等，不能把 1.31 当成实际 GPU 小时的倍率。这个配方的切换点在预训练中途，也没有回答只剩最后 10% 预算时要多快打开门。

## 推理时，什么时候值得再跑一轮

### 两轮有用，第三轮还会更好吗

回看 LoopTitan 附录 D.2 的另一张图。把固定两轮训练的 Muon 模型直接改成一轮或三轮，验证损失分别比两轮高 121.2 和 21.4 mBPB{{< cite 1 >}}。这里用的是验证集，开头的 120.9 来自测试集。权重可以继续调用，后段却未必学过如何读取第三轮的状态。

再看训练时就覆盖了多种轮数的 Dory2.0。按 NVIDIA 对 13 项评测的汇总口径，同一个检查点跑一到四轮，平均分依次为 43.3、55.0、57.8 和 58.6{{< cite 7 >}}。第二轮多拿 11.7 分，第四轮只再多拿 0.8 分。两篇文章的模型和指标都不同，不能把差异归因于某一种训练技巧。它们提示我们分别检查两件事，额外的轮次是否有用，以及多出来的收益能否覆盖多出来的成本。

### 权重共享了，KV 呢

自回归解码时，模型会把历史 token 的键和值保存下来，供后续 token 读取，这就是 KV 缓存。一层注意力在第 $r$ 轮写出的键值可以简写成

$$
K^{(r)}=H^{(r)}W_K,\qquad
V^{(r)}=H^{(r)}W_V.
$$

这里 $H^{(r)}$ 是这次调用送入投影的表示。两轮共享 $W_K,W_V$，但 $H^{(r)}$ 会变。如果后续 token 在第 $r$ 轮需要看到历史 token 同一轮的键值，缓存就得区分轮次。

假设是等规格的全注意力层，批量为 $B$，每条序列缓存 $S$ 个位置，每层有 $n_{\rm kv}$ 个 KV 头，头维度为 $d_h$，每个元素占 $s$ 字节。前后段一共有 $L_o$ 个注意力层，共享段有 $L_b$ 个。若逐轮保存，忽略分页和对齐开销，

$$
M_{\rm KV}=2BSn_{\rm kv}d_hs\,(L_o+RL_b).
$$

最前面的 2 对应 K 和 V。这里数的是产生缓存的注意力层。Dory2.0 的共享段有 24 层，只有 3 层是注意力，全模型一轮合计 6 层注意力。跑四轮时要保存 $3+4\times3=15$ 份注意力 KV，是单轮的 2.5 倍。它也提供只保留最后一轮 KV 的选项，注意力缓存因此回到单轮大小。代价是四轮时在报告的十项评测上平均下降约 1.4 分，GDP 层仍然有逐轮的定长状态{{< cite 7 >}}。

### 哪一轮可以退出

有些模型让每个 token 自己决定跑多深。Ouro 的退出门在第 $r$ 轮给出条件退出概率 $\lambda_r$。如果最多允许 $R$ 轮，那么前面各轮都要先留下来，这一轮才有机会退出{{< cite 20 >}}。

$$
\begin{aligned}
q_r&=\lambda_r\prod_{j\lt r}(1-\lambda_j),\quad r\lt R,\\
q_R&=\prod_{j\lt R}(1-\lambda_j).
\end{aligned}
$$

例如最多三轮，前两轮的条件退出概率都是一半，最终分配给三轮的概率是 $1/2,1/4,1/4$。如果按分布抽样，期望执行 1.75 轮。Ouro 还给出按累积概率阈值退出的确定性策略。阈值取 0.7 时，这个例子会在第二轮退出。二者的平均计算量要按实际策略分别统计。

现在考虑一个已经在第一轮退出的 token。下一个 token 跑到第三轮时，上一个 token 的第三轮 KV 在哪里？Mixture-of-Recursions 给出了两种做法。可以让后续轮次只访问走到相同深度的 token，也可以统一读取所有 token 第一轮的 KV{{< cite 21 >}}。前者缩小了可见上下文，后者保留位置但改变了表示。选退出策略时就得一并决定这个问题。

### 谁写的缓存，会改变谁胜出

Li 和 Li 在四轮 Ouro 上比较了两种都只保留两份 KV 的策略{{< cite 22 >}}。把每一轮读取的历史 KV 来源依次写成四个数字。

- **1133** 保留第一、三轮。前两轮读历史的第一轮 KV，后两轮读第三轮 KV。
- **1222** 保留第一、二轮。第一轮读历史的第一轮 KV，其余三轮都读第二轮 KV。

直觉上，1133 能读到更晚的表示，或许更好。先用原生的 1234 策略写完整段前缀，只在最后打分时切换读取方式，结果确实如此。再让两种策略各自从头处理前缀，排序就反过来了。

{{< loop_figure "cache" >}}

在 Ouro-1.4B 上，1133 从领先 4.38 个百分点变成落后 8.04 个百分点。为什么会翻转？1133 虽然不保存第二轮的 KV，第二轮却已经改读了历史的第一轮 KV。它算出的隐藏状态会送进第三轮，从而改变第三轮**写给未来 token** 的内容。原生前缀把这部分影响藏起来了。只在最后一个位置换读取规则，测到的是借用别人写好的缓存时谁读得好{{< cite 22 >}}。

实际推理系统还有折中方案。按照 SGLang 的 GLM-5.4 实现，第一轮稀疏注意力选出至多 2,048 个历史位置。第二轮拿自己的新查询给这些位置重新打分，并一起考虑本轮最近 128 个位置，用同一个归一化分母合并。这既保留了远处的信息，又不需要第二轮再完整搜索一次长前缀{{< cite 6 >}}。

## 答案变短，算力就省了吗

把一次请求粗略拆成读入提示和逐 token 生成两部分。若输出 $N$ 个 token，第 $t$ 个 token 用 $R_t$ 轮，已有上下文长度为 $S_t$，总成本是

$$
C_{\rm req}=C_{\rm prefill}+
\sum_{t=1}^{N} C_{\rm decode}(R_t,S_t).
$$

假设暂时忽略提示成本和上下文变化，开启第二轮后每 token 成本变为原来的 1.5 倍。要让总生成成本下降，输出长度就必须降到原来的三分之二以下。只报「思维链短了 20%」，按这个假设算，反而要多花 $1.5\times0.8-1=20\%$ 的计算。

还有一个容易误判的地方。一道题答错时，模型可能一直生成到长度上限。提高准确率后，原来冗长的错误尝试变成了短得多的正确答案。平均长度当然会下降，但这和把原本就能答对的题算得更简洁，是两种收益。

Chen 等人把同一问题的回答按两边都对、两边都错、由错变对、由对变错分组。在六组从普通模型增加每 token 计算量的比较里，正确性发生变化的回答对平均长度净下降的贡献为 61.8% 到 91.9%。他们还把已经预训练好的共享块逐轮复制，保持微调起点的函数和每 token 执行路径一致，再让各份权重独立更新。在这些对照中，共享本身没有带来稳定的短答案优势{{< cite 23 >}}。

我更愿意把一次请求的耗时和解出一道题的成本都报出来。把所有尝试的成本加起来，失败的也算，再除以成功次数，就得到每次成功的平均成本。NVIDIA 对 Dory2.0 的估算很能说明问题。相对单轮，两轮在 13 项评测中的 10 项降低了每次成功的生成成本，四轮只在 6 项上更低。与此同时，四轮的平均分仍然最高{{< cite 7 >}}。

## 回到第二轮

如果只知道「去掉第二轮以后，loss 涨了」，我们已经知道模型学会了依赖这段计算。接下来还差三个判断。

**它依赖的是什么？** 如果关心推理，看替换第一轮状态后，下一轮能否拿着新的中间结果，在原来的上下文中继续完成任务。能从状态里读出「大阪」是第一步，能用大阪在另一张表里找到 7，证据更强。

**这段计算要不要共享权重？** 如果关心架构，先把执行深度相同的独立模型摆在旁边。对 MoE，还要交代多出来的层从哪里拿参数。把每层 88 个专家拆成两层各 44 个，和原样复制 88 个专家，回答的是两个不同的预算问题。

**这段计算值得花在哪里？** 如果关心部署，把前缀写入、逐轮 KV、实际生成长度和失败尝试都算进去。最后留下的可能是第二轮，也可能是更长的上下文、更大的批量，或多一次独立尝试。

我觉得 Loop 最有意思的地方，在于它让我们可以分别决定一段网络**存几份、用几次、每次接着什么信息算**。前两个数能从结构图里读出来。第三个问题，要顺着第一轮写出的状态，一直追到第二轮怎样用它。

更多论文、模型卡和系统实现见 [Awesome-Loop 的主题索引](https://github.com/JiwenJ/Awesome-Loop#browse-by-topic)。本文选材对应 [2026 年 12 月 30 日的阅读指南](https://github.com/JiwenJ/Awesome-Loop/blob/ab2e0be53cbf29ddbcc7532a60956e1eff43617b/docs/reading-guide.md)。文中的训练和评测数字均来自所引论文或项目公开记录。

<details class="technical-note">
<summary>参考文献与公开记录（24 项）</summary>

{{< references >}}

</details>

## 引用本文

{{< cite_article >}}
