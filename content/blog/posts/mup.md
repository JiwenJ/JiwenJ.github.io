---
title: "μP：前身、原理与后续发展"
mathTitle: '$\mu\mathrm{P}$：前身、原理与后续发展'
date: "2026-10-25T18:28:00+08:00"
lastmod: "2026-12-30"
author: ["Jiwen Jiang"]
description: "最大更新参数化的理论背景、尺度规则与超参数迁移。"
mathDescription: '$\mu\mathrm{P}$ 的理论背景、尺度规则与超参数迁移。'
summary: "从初始化推导 μP 的更新规则。用交互图比较逐层缩放、学习率迁移的代价，以及共享权重对深度缩放的影响。"
mathSummary: '从初始化推导 $\mu\mathrm{P}$ 的更新规则。用交互图比较逐层缩放、学习率迁移的代价，以及共享权重对深度缩放的影响。'
tags: ["μP", "Initialization", "NTK", "Mean Field"]
categories: ["Deep Learning"]
draft: false
math: true
isCJKLanguage: true
ShowToc: true
TocOpen: false
citationKey: "jiang2026mup"
citationUrl: "https://jiwenj.github.io/blog/posts/mup/"
references:
  - id: 1
    title: "Understanding the Difficulty of Training Deep Feedforward Neural Networks"
    authors: "Xavier Glorot, Yoshua Bengio"
    source: "AISTATS 2010"
    url: "https://proceedings.mlr.press/v9/glorot10a.html"
  - id: 2
    title: "Delving Deep into Rectifiers: Surpassing Human-Level Performance on ImageNet Classification"
    authors: "Kaiming He, Xiangyu Zhang, Shaoqing Ren, Jian Sun"
    source: "arXiv:1502.01852, 2015"
    url: "https://arxiv.org/abs/1502.01852"
  - id: 3
    title: "Deep Neural Networks as Gaussian Processes"
    authors: "Jaehoon Lee et al."
    source: "ICLR 2018"
    url: "https://arxiv.org/abs/1711.00165"
  - id: 4
    title: "Neural Tangent Kernel: Convergence and Generalization in Neural Networks"
    authors: "Arthur Jacot, Franck Gabriel, Clément Hongler"
    source: "NeurIPS 2018"
    url: "https://arxiv.org/abs/1806.07572"
  - id: 5
    title: "A Mean Field View of the Landscape of Two-Layers Neural Networks"
    authors: "Song Mei, Andrea Montanari, Phan-Minh Nguyen"
    source: "arXiv:1804.06561, 2018"
    url: "https://arxiv.org/abs/1804.06561"
  - id: 9
    title: "Tensor Programs IV: Feature Learning in Infinite-Width Neural Networks"
    authors: "Greg Yang, Edward J. Hu"
    source: "ICML 2021"
    url: "https://proceedings.mlr.press/v139/yang21c.html"

  - id: 6
    title: "Exponential Expressivity in Deep Neural Networks through Transient Chaos"
    authors: "Ben Poole et al."
    source: "NIPS 2016"
    url: "https://arxiv.org/abs/1606.05340"
  - id: 7
    title: "Deep Information Propagation"
    authors: "Samuel S. Schoenholz et al."
    source: "ICLR 2017"
    url: "https://arxiv.org/abs/1611.01232"
  - id: 8
    title: "Tensor Programs I: Wide Feedforward or Recurrent Neural Networks of Any Architecture are Gaussian Processes"
    authors: "Greg Yang"
    source: "NeurIPS 2019"
    url: "https://arxiv.org/abs/1910.12478"
  - id: 10
    key: "yang2022tensorprogramsvtuning"
    title: "Tensor Programs V: Tuning Large Neural Networks via Zero-Shot Hyperparameter Transfer"
    authors: "Greg Yang et al."
    source: "arXiv:2203.03466, 2022"
    url: "https://arxiv.org/abs/2203.03466"
  - id: 11
    title: "Tensor Programs VI: Feature Learning in Infinite-Depth Neural Networks"
    authors: "Greg Yang, Dingli Yu, Chen Zhu, Soufiane Hayou"
    source: "arXiv:2310.02244, 2023"
    url: "https://arxiv.org/abs/2310.02244"
  - id: 12
    title: "u-μP: The Unit-Scaled Maximal Update Parametrization"
    mathTitle: 'u-$\mu\mathrm{P}$: The Unit-Scaled Maximal Update Parametrization'
    authors: "Charlie Blake et al."
    source: "ICLR 2025"
    url: "https://arxiv.org/abs/2407.17465"
  - id: 13
    key: "dey2026dontlazycompletepenables"
    title: "Don't Be Lazy: CompleteP Enables Compute-Efficient Deep Transformers"
    authors: "Nolan Dey et al."
    source: "NeurIPS 2025"
    url: "https://arxiv.org/abs/2505.01618"
  - id: 14
    key: "yang2024spectralconditionfeaturelearning"
    title: "A Spectral Condition for Feature Learning"
    authors: "Greg Yang, James B. Simon, Jeremy Bernstein"
    source: "arXiv:2310.17813, 2023"
    url: "https://arxiv.org/abs/2310.17813"
  - id: 15
    key: "zheng2026spectralconditionmupwidthdepth"
    title: "Spectral Condition for μP under Width-Depth Scaling"
    mathTitle: 'Spectral Condition for $\mu\mathrm{P}$ under Width-Depth Scaling'
    authors: "Chenyu Zheng et al."
    source: "arXiv:2603.00541, 2026"
    url: "https://arxiv.org/abs/2603.00541"
  - id: 16
    key: "lee2026completep"
    title: "CompleteP for RL: Maintaining Feature Learning When Scaling Deep Reinforcement Learning"
    authors: "Adam Lee et al."
    source: "ICML 2026"
    url: "https://proceedings.mlr.press/v306/lee26ai.html"
  - id: 17
    key: "mlodozeniec2025completedhyperparametertransfermodules"
    title: "Completed Hyperparameter Transfer across Modules, Width, Depth, Batch & Duration"
    authors: "Bruno Mlodozeniec et al."
    source: "ICLR 2026 · arXiv:2512.22382v2"
    url: "https://arxiv.org/abs/2512.22382v2"
  - id: 18
    key: "chickering2026gqamupmaximalparameterizationupdate"
    title: "GQA-μP: The maximal parameterization update for grouped query attention"
    mathTitle: 'GQA-$\mu\mathrm{P}$: The maximal parameterization update for grouped query attention'
    authors: "Kyle R. Chickering et al."
    source: "arXiv:2605.15290, 2026"
    url: "https://arxiv.org/abs/2605.15290"
  - id: 19
    key: "liu2025muonscalablellmtraining"
    title: "Muon is Scalable for LLM Training"
    authors: "Jingyuan Liu et al."
    source: "arXiv:2502.16982, 2025"
    url: "https://arxiv.org/abs/2502.16982"
  - id: 20
    key: "gupta2026extendingmupspectralconditions"
    title: "Extending μP: Spectral Conditions for Feature Learning Across Optimizers"
    mathTitle: 'Extending $\mu\mathrm{P}$: Spectral Conditions for Feature Learning Across Optimizers'
    authors: "Akshita Gupta et al."
    source: "arXiv:2602.20937, 2026"
    url: "https://arxiv.org/abs/2602.20937"
  - id: 21
    key: "xu2026widthscalingneuraloptimizers"
    title: "On the Width Scaling of Neural Optimizers Under Matrix Operator Norms I: Row/Column Normalization and Hyperparameter Transfer"
    authors: "Ruihan Xu, Jiajin Li, Yiping Lu"
    source: "arXiv:2603.09952, 2026"
    url: "https://arxiv.org/abs/2603.09952"
  - id: 22
    key: "qiu2026hyperparametertransferenablesconsistent"
    title: "Hyperparameter Transfer Enables Consistent Gains of Matrix-Preconditioned Optimizers Across Scales"
    authors: "Shikai Qiu et al."
    source: "NeurIPS 2025"
    url: "https://arxiv.org/abs/2512.05620"
  - id: 23
    key: "zhao2026principledmuonmumathsfpensuring"
    title: "Towards a Principled Muon under μP: Ensuring Spectral Conditions throughout Training"
    mathTitle: 'Towards a Principled Muon under $\mu\mathrm{P}$: Ensuring Spectral Conditions throughout Training'
    authors: "John Zhao"
    source: "arXiv:2601.01306, 2026"
    url: "https://arxiv.org/abs/2601.01306"
  - id: 24
    key: "xie2026controlledllmtrainingspectral"
    title: "Controlled LLM Training on Spectral Sphere"
    authors: "Tian Xie et al."
    source: "arXiv:2601.08393, 2026"
    url: "https://arxiv.org/abs/2601.08393"
  - id: 25
    key: "velikanov2026learnablemultipliersfreeingscale"
    title: "Learnable Multipliers: Freeing the Scale of Language Model Matrix Layers"
    authors: "Maksim Velikanov et al."
    source: "arXiv:2601.04890, 2026"
    url: "https://arxiv.org/abs/2601.04890"
  - id: 26
    key: "ren2026rethinkinglanguagemodelscaling"
    title: "Rethinking Language Model Scaling under Transferable Hypersphere Optimization"
    authors: "Liliang Ren et al."
    source: "arXiv:2603.28743, 2026"
    url: "https://arxiv.org/abs/2603.28743"
  - id: 27
    key: "malasnicki2025muparametrizationmixtureexperts"
    title: "μ-Parametrization for Mixture of Experts"
    mathTitle: '$\mu$-Parametrization for Mixture of Experts'
    authors: "Jan Małaśnicki et al."
    source: "arXiv:2508.09752, 2025"
    url: "https://arxiv.org/abs/2508.09752"
  - id: 28
    key: "jiang2026hyperparametertransfermixtureofexpertlayers"
    title: "Hyperparameter Transfer with Mixture-of-Expert Layers"
    authors: "Tianze Jiang et al."
    source: "arXiv:2601.20205, 2026"
    url: "https://arxiv.org/abs/2601.20205"
  - id: 29
    key: "vankadara2026scalemixtureofexpertsmupmaximally"
    title: "How to Scale Mixture-of-Experts: From muP to the Maximally Scale-Stable Parameterization"
    mathTitle: 'How to Scale Mixture-of-Experts: From $\mu\mathrm{P}$ to the Maximally Scale-Stable Parameterization'
    authors: "Leena Chennuru Vankadara et al."
    source: "arXiv:2605.14200, 2026"
    url: "https://arxiv.org/abs/2605.14200"
  - id: 30
    key: "peng2026completemueoptimalhyperparametertransfer"
    title: "Complete-muE: Optimal Hyperparameter Transfer and Scaling for MoE Models"
    authors: "Hongwu Peng et al."
    source: "arXiv:2605.23893v2, 2026"
    url: "https://arxiv.org/abs/2605.23893v2"
  - id: 31
    key: "dhir2026why"
    title: "Why Routers Freeze: Infinite Width Learning Dynamics for Mixture of Experts"
    authors: "Anish Dhir, Volkan Cevher, Leena Chennuru Vankadara"
    source: "OpenReview, 2026"
    url: "https://openreview.net/forum?id=AhwB471ARJ"
  - id: 32
    key: "zhou2026setlearningratelargescale"
    title: "How to Set the Learning Rate for Large-Scale Pre-training?"
    authors: "Yunhua Zhou et al."
    source: "arXiv:2601.05049, 2026"
    url: "https://arxiv.org/abs/2601.05049"
  - id: 33
    key: "bergsma2026scalingcollapseefficientpredictable"
    title: "Scaling with Collapse: Efficient and Predictable Training of LLM Families"
    authors: "Shane Bergsma et al."
    source: "ICLR 2026"
    url: "https://arxiv.org/abs/2509.25087"
  - id: 34
    key: "kim2026letsscalestepstep"
    title: "Let's Scale Step by Step: Compute-Efficient Hyperparameter Transfer for Large-Scale Mixture-of-Experts"
    authors: "Nayeon Kim et al."
    source: "arXiv:2608.20061, 2026"
    url: "https://arxiv.org/abs/2608.20061"
  - id: 35
    title: "mup：最大更新参数化的 PyTorch 实现"
    mathTitle: '$\mu\mathrm{P}$：最大更新参数化的 PyTorch 实现'
    authors: "Microsoft Research"
    source: "原作者代码与文档"
    url: "https://github.com/microsoft/mup"
  - id: 36
    key: "seo2026hybridlrtransfer"
    title: "Learning Rate Transfer for Hybrid Transformer-SSM Architectures"
    authors: "Jimin Seo et al."
    source: "arXiv:2610.01172v2, 2026"
    url: "https://arxiv.org/abs/2610.01172v2"
  - id: 37
    key: "mekhzoum2026uniformtransfer"
    title: "Learning Rate Transfer via Uniform Convergence in Smooth Nonlinear μP MLPs"
    mathTitle: 'Learning Rate Transfer via Uniform Convergence in Smooth Nonlinear $\mu\mathrm{P}$ MLPs'
    authors: "Hamza Mekhzoum"
    source: "TMLR 2026"
    url: "https://openreview.net/forum?id=0fyjoOFW9k"
  - id: 38
    key: "wen2026fasttransfer"
    title: "On fast hyperparameter transfer across width and training horizon"
    authors: "Garrett G. Wen et al."
    source: "arXiv:2612.01449, 2026"
    url: "https://arxiv.org/abs/2612.01449"
  - id: 39
    key: "yao2026beyondstability"
    title: "Beyond Stability: Attention-to-MLP Interaction in Infinite-Depth Transformers"
    authors: "Zihan Yao, Ruoyu Wu, Tianxiang Gao"
    source: "arXiv:2612.26055, 2026"
    url: "https://arxiv.org/abs/2612.26055"
  - id: 40
    key: "wang2026loopedtransformers"
    title: "Loop-μP: Residual Scaling and Hyperparameter Transfer in Looped Transformers"
    mathTitle: 'Loop-$\mu\mathrm{P}$: Residual Scaling and Hyperparameter Transfer in Looped Transformers'
    authors: "Shaowen Wang et al."
    source: "arXiv:2606.18524v3, 2026"
    url: "https://arxiv.org/abs/2606.18524v3"
  - id: 41
    key: "xu2026loopbeyond"
    title: "Loo-P beyond Language: Scaling Looped Transformers with Structured Residuals"
    authors: "Yiran Xu et al."
    source: "arXiv:2611.36567, 2026"
    url: "https://arxiv.org/abs/2611.36567"
  - id: 42
    key: "qiu2026autop"
    title: "Scaling General Architectures and Optimizers with Automatic Parameterization"
    authors: "Shikai Qiu et al."
    source: "arXiv:2612.46437, 2026"
    url: "https://arxiv.org/abs/2612.46437"
  - id: 43
    key: "tarlton2026muoncompletep"
    title: "Hyperparameter Transfer for Muon under CompleteP: Width, Depth, and Training Length at Small Scale"
    authors: "Shane Tarlton"
    source: "arXiv:2612.32809, 2026"
    url: "https://arxiv.org/abs/2612.32809"
  - id: 44
    key: "xiong2026truncate"
    title: "Truncate or Not? A Scaling Study of Looped Transformers with Truncated Backpropagation"
    authors: "Xuyuan Xiong et al."
    source: "arXiv:2610.26030v2, 2026"
    url: "https://arxiv.org/abs/2610.26030v2"
  - id: 45
    key: "alephalpha2026bienenelfemini"
    title: "Bienenelfe-Mini: A Small Open-Weight Mixture-of-Experts Model"
    authors: "Aleph Alpha"
    source: "arXiv:2612.24263, 2026"
    url: "https://arxiv.org/abs/2612.24263"
  - id: 46
    key: "jovanovic2026distp"
    title: "DistP: Scaling Local-Update Training with Zero-Shot Hyperparameter Transfer"
    authors: "Andrej Jovanović et al."
    source: "arXiv:2611.27808, 2026"
    url: "https://arxiv.org/abs/2611.27808"
  - id: 47
    key: "altrock2026maximal"
    title: "Maximal-update limits of neural networks: Operator representations, sample path regularity and uniform coupling bounds"
    authors: "Frederick Altrock, Steffen Dereich"
    source: "arXiv:2612.28452v2, 2026"
    url: "https://arxiv.org/abs/2612.28452"
---

小模型上调好的学习率，换到更宽的网络上往往不再合适。宽度改变了每层参与求和的项数，也改变了梯度对特征的作用。即使初始化时的激活方差相近，训练中的特征更新仍可能随着宽度增大而爆炸或消失。

$\mu\mathrm{P}$（Maximal Update Parametrization，最大更新参数化）通过配套的初始化和更新规则，在稳定性约束下保留不随宽度消失的特征更新。理解这套规则，可以从初始化、神经网络高斯过程（NNGP）、神经正切核（NTK）与均值场的关系入手[^reading]。

假设小模型选出的基准学习率是 1，换到大模型上，最好的候选值变成了 1.5。值得为此重新调参吗？这取决于用 1 和用 1.5 时的损失差。

可以先看三张交互图。把宽度从 64 改到 256，看看[每层的初始化与学习率怎样变化](#mup-width)。再用论文公开的扫描数据[比较不同学习率的损失](#mup-transfer)。最后，看看[48 层各用一次和 12 层重复四次](#mup-loop)有什么区别。

## 一、$\mu\mathrm{P}$ 的前身

这些理论在历史上有不少并行发展，讨论的对象也不同：有的分析随机初始化，有的描述训练过程。以下固定输入维度与网络深度，让隐藏层宽度 $n$ 增长。$O(1)$ 表示量级不随宽度增长，而非数值恰好等于一[^scales]。

### 标准参数化与参数坐标

常见的标准参数化（Standard Parametrization，SP）直接存储各层权重，按 fan-in 一类规则初始化，再用指定的学习率训练。比较不同宽度时，学习率是否随宽度变化也是参数化的一部分。

完整的参数化包括实际存储的参数、前向计算中的倍率、初始化分布和优化器的学习率。权重的初始化标准差相同，训练过程仍可能不同。

对于固定的重参数化 $w=s\theta$，普通 SGD 在实际权重坐标下的有效学习率为

$$
\eta_w=\eta_\theta s^2.
$$

因此，要让两种参数坐标对应相同的训练轨迹，前向倍率、初始化与学习率都需要匹配。

<details class="technical-note">
<summary>重参数化下的 SGD 学习率</summary>

设真正参与计算的权重为 $w$，程序存储的参数为 $\theta$，二者满足

$$
w=s\theta,
$$

其中 $s$ 可以依赖模型宽度，但在一次训练中固定。这里的 $\mathcal L$ 仅指数据损失，不含另外施加的权重衰减。使用普通 SGD，根据链式法则，

$$
\nabla_\theta\mathcal L=s\nabla_w\mathcal L,
\qquad
\Delta w=s\Delta\theta
=-\eta_\theta s^2\nabla_w\mathcal L.
$$

因此，以 $\theta$ 为坐标训练时，在 $w$ 坐标下对应的有效学习率为

$$
\eta_w=\eta_\theta s^2.
$$

例如，把 $s$ 改成 $1/\sqrt n$，同时保持 $\eta_\theta$ 不变，会让 $w$ 坐标下的有效学习率多出 $1/n$。即使通过调整初始化使两个实现拥有相同的初始函数分布，它们后续的训练轨迹仍可能不同。


</details>

上述 $s^2$ 关系限定于普通 SGD。Adam 会利用梯度历史归一化更新，在相同的参数重缩放下，需要另外计算有效学习率。

### Xavier 与 He 初始化

考虑一层线性变换

$$
z_j=\sum_{i=1}^{n_{\rm in}}W_{ji}h_i.
$$

在零均值权重、适当独立性等初始化近似下，它的二阶矩满足

$$
\mathbb E[z_j^2]
\approx n_{\rm in}\operatorname{Var}(W_{ji})\mathbb E[h_i^2].
$$

要保持 $z_j$ 的二阶矩，输入项变多时，权重方差需要相应缩小。反向传播也有类似计算，但求和项数与输出维度有关。

Xavier 初始化综合考虑前向与反向传播，在接近线性的分析下给出常见的方差选择{{< cite 1 >}}：

$$
\operatorname{Var}(W_{ji})
=\frac{2}{n_{\rm in}+n_{\rm out}}.
$$

He 初始化进一步考虑 ReLU：对称输入经过 ReLU 后，二阶矩减半，因此保持前向二阶矩的常见选择为{{< cite 2 >}}

$$
\operatorname{Var}(W_{ji})=\frac{2}{n_{\rm in}}.
$$

这些规则约束随机初始化时的激活与梯度尺度。输入、输出维度不同时，前向和反向的稳定性通常还需要取舍。训练中的特征变化还取决于学习率和梯度作用于输入的方式；仅有初始化的方差条件，不能保证特征更新在不同宽度下保持相近尺度。

### 初始化的高斯过程极限

把隐藏层宽度记为 $n$，考虑标量输出

$$
f_n(x)=\frac{1}{\sqrt n}
\sum_{i=1}^{n}a_i\phi(w_i^\top x).
$$

假设各神经元独立同分布初始化，$a_i$ 与 $w_i$ 独立，且 $a_i$ 零均值、相关二阶矩有限。对固定输入，输出是许多独立随机贡献的归一化求和。对一组固定输入同时应用中心极限定理，它们的输出可以收敛到联合高斯分布。

在这个设定下，输出方差为

$$
\operatorname{Var}[f_n(x)]
=\operatorname{Var}[a\phi(w^\top x)].
$$

若右侧是有限非零常数，初始输出的波动便保持 $O(1)$。这里使用了独立、零均值贡献的求和及其归一化，单个神经元的激活本身不需要服从高斯分布。

由此得到的高斯过程视角，把随机网络看成一个函数先验。其协方差由初始化和激活函数决定；Lee 等人的工作将这一对应关系系统地扩展到深层网络{{< cite 3 >}}[^gp]。

这个函数先验给出了初始化时 $f_0$ 的随机分布，可用于相应的贝叶斯推断。梯度下降中的隐藏特征是否变化，还取决于函数对参数的敏感度和更新尺度。

### NTK 极限中的训练

神经正切核将参数梯度组合成一个输入之间的相似度：

$$
K_\theta(x,x')
=\left\langle\nabla_\theta f(x),
\nabla_\theta f(x')\right\rangle.
$$

仍使用上一节的 $1/\sqrt n$ 两层网络，并令存储参数 $a_i,w_i$ 的初始化量级为 $O(1)$。若损失导数、输入与相关激活导数保持有界，对单个隐藏权重有

$$
\nabla_{w_i}f_n(x)
=\frac{a_i}{\sqrt n}\phi'(w_i^\top x)x
=O(n^{-1/2}).
$$

因此，在学习率 $\eta=O(1)$ 的普通 SGD 下，固定索引的典型单元有单步 $\Delta w_i=O(n^{-1/2})$。在不随宽度增长的有限训练时间内，并满足相应正则性与稳定性条件时，这类单元的特征变化可以随宽度增大而消失[^time]。

大量微小的参数更新共同作用于输出，仍然可以使网络函数发生 $O(1)$ 变化。NTK 理论刻画的一类极限中，初始化核收敛到确定性极限，并在训练期间保持不变，函数更新由固定核控制{{< cite 4 >}}。

例如，在梯度流下，把训练集上的输出记为向量 $f_t$，便得到

$$
\frac{\mathrm d f_t}{\mathrm dt}
=-K_0\nabla_f\mathcal L(f_t).
$$

固定核使训练分析大幅简化，同时限制了模型在这一极限中的表示适应能力。有限宽网络会偏离这个极限，而该近似是否适用，还取决于参数化、学习率和训练时间。

### 均值场训练动力学

另一种两层网络尺度是

$$
f_n(x)=\frac{1}{n}
\sum_{i=1}^{n}a_i\phi(w_i^\top x).
$$

现在单个参数对输出的梯度带有 $1/n$。若在上述存储坐标中配合学习率

$$
\eta=n\eta_0,
$$

那么宽度因子会在更新中抵消。例如，对单个样本的损失 $\ell(f_n(x),y)$，

$$
\Delta w_i
=-\eta_0\,\partial_f\ell\,
a_i\phi'(w_i^\top x)x.
$$

当相关量保持有界、损失梯度非退化且 $\eta_0$ 适当时，单个神经元可以保持 $O(1)$ 的更新尺度，特征变化不会被宽度强制压到零。具体梯度仍受数据、激活和对称性影响，部分神经元的更新可能为零。这里的 $\eta\propto n$ 对应当前存储坐标；换一种参数表示后，需要重新换算有效学习率。

均值场方法把神经元群体写成经验分布

$$
\rho_n=\frac1n\sum_{i=1}^{n}\delta_{(a_i,w_i)},
\qquad
f_n(x)=\int a\phi(w^\top x)\,\mathrm d\rho_n(a,w),
$$

再研究这个分布随训练的演化。Mei 等人的工作说明，在适当缩放极限下，两层网络的 SGD 可以用分布动力学描述{{< cite 5 >}}。

若初始化时各项独立且零均值，$1/n$ 平均的输出波动通常为 $O(n^{-1/2})$，所以初始输出可以趋近零[^mf-init]。初始输出方差消失，与训练中产生非退化的输出和特征变化是相容的。

这个均值场例子与前面的 NTK 例子，在初始函数分布和训练尺度上都有差异。前向倍率与学习率共同决定了各自的极限，单独替换其中一项通常会改变结论。

### 信号传播中的均值场

前面的均值场描述神经元分布随训练时间的演化。初始化理论中也有一类均值场分析，研究信号沿网络深度的传播。

Poole 等人的工作{{< cite 6 >}}和 Schoenholz 等人的 Deep Information Propagation{{< cite 7 >}}追踪随机初始化时的信号尺度与输入间相关性，分析它们经过每一层网络后的变化。

在基本的宽全连接网络中，把激活前数值的二阶矩记为 $q_\ell$，可以得到这样的递推：

$$
q_{\ell+1}
=\sigma_w^2\,
\mathbb E_{Z\sim\mathcal N(0,1)}
[\phi(\sqrt{q_\ell}Z)^2]
+\sigma_b^2.
$$

这里假设各层独立高斯初始化，权重方差为 $\sigma_w^2/n_\ell$，偏置方差为 $\sigma_b^2$，并在固定深度下取大宽度。$q_\ell$ 的稳定性约束单个输入的信号尺度；不同输入之间的信息能否被保留，还需要同时追踪它们的协方差。

Tensor Programs 用更通用的计算语言分析大宽度极限。Tensor Programs I 将初始化时的高斯过程对应扩展到更广泛的网络计算{{< cite 8 >}}；后续工作进一步处理训练中的参数与特征相关性。


## 二、$\mu\mathrm{P}$ 的尺度规则

### 两个隐藏层的 MLP

初始化信号稳定、输出能够学习、隐藏特征持续变化，是三个不同的条件。NTK 极限允许输出学习，隐藏特征却在领先阶冻结。

Yang 与 Hu 在 Tensor Programs IV 中研究了宽度相关参数化及其训练极限，提出最大更新参数化 $\mu\mathrm{P}${{< cite 9 >}}。这里的“最大”指在稳定性约束下，让各层特征保留不随宽度消失的更新尺度；它不要求把数值学习率或参数更新范数设得尽可能大。

考虑两个隐藏层、标量输出的 ReLU MLP：

$$
\begin{aligned}
z_1&=W_1x, & h_1&=\operatorname{ReLU}(z_1),\\
z_2&=W_2h_1, & h_2&=\operatorname{ReLU}(z_2),\\
f(x)&=W_3h_2.
\end{aligned}
$$

其中 $W_1\in\mathbb R^{n\times d}$、$W_2\in\mathbb R^{n\times n}$、$W_3\in\mathbb R^{1\times n}$。固定输入维度 $d$、深度、批量和数据，只增加宽度 $n$。程序直接存储这三个有效权重，不额外添加前向倍率；暂不引入偏置、归一化或权重衰减。表中的学习率直接作用于公式里的 $W$。

### 梯度与输入的相关性

初始化方差的计算依赖独立随机项的抵消。训练时，同一个输入同时出现在梯度和前向计算中，这一独立性不再成立。

对单个样本的损失 $\ell(f(x),y)$，令 $\delta_2=\partial\ell/\partial z_2$。隐藏层梯度与 SGD 更新满足

$$
\nabla_{W_2}\ell=\delta_2h_1^\top,
\qquad
(\Delta W_2)h_1
=-\eta_2\delta_2\|h_1\|^2.
$$

右侧的平方和 $\|h_1\|^2$ 通常具有 $n$ 的量级，而不是随机符号求和的 $\sqrt n$ 量级。梯度与输入的对齐，使许多很小的参数更新仍能对特征产生有限作用。

三类权重因此需要不同的缩放：输入层只对固定的 $d$ 个输入求和，后两层对 $n$ 个特征求和，读出层还决定反传到隐藏层的梯度尺度。

<details class="technical-note">
<summary>三层 SGD 学习率的尺度推导</summary>

取输入与隐藏层的初始化标准差分别为 $\sigma_1/\sqrt d$、$\sigma_2/\sqrt n$，读出层取 $\sigma_3/n$，其中 $\sigma_i$ 不随宽度变化。前两个隐藏表示的典型坐标保持常数量级。设损失对输出的导数 $\ell'$ 有界且非退化。

固定 $h_2$，读出层更新对输出的作用为

$$
\Delta f_{\rm readout}
=-\eta_{\rm out}\ell'\|h_2\|^2
=O(\eta_{\rm out}n).
$$

因此应取 $\eta_{\rm out}\propto 1/n$，让这部分输出变化保持常数量级。

在上述随机初始化下，第二层反传信号

$$
\delta_2=\ell'W_3^\top\odot\operatorname{ReLU}'(z_2)
$$

的典型坐标为 $O(1/n)$。在更新恒等式中，$1/n$ 与 $\|h_1\|^2=O(n)$ 抵消，因此 $\eta_{\rm hidden}\propto 1$。

在这一初始化和固定深度设定下，继续反传得到的 $\delta_1$ 的典型坐标也为 $O(1/n)$。输入层的直接变化为

$$
(\Delta W_1)x=-\eta_{\rm in}\delta_1\|x\|^2.
$$

$d$ 固定，$\|x\|^2$ 不随 $n$ 增长，因此需要 $\eta_{\rm in}\propto n$。

这些计算给出了初始化附近的尺度选择。训练还会改变各层输入，并形成参数与特征之间的相关性。例如，联合更新隐藏层时有

$$
\Delta z_2=(\Delta W_2)h_1+W_2\Delta h_1
 +(\Delta W_2)\Delta h_1.
$$

只分析第一项不足以证明整个训练轨迹的性质；Tensor Programs 系统地处理了这些相关性与训练极限{{< cite 9 10 >}}。

</details>

### 有效权重坐标下的缩放规则

在上述有效权重坐标中，三类参数的宽度依赖关系如下{{< cite 10 >}}。$\sigma_i$ 与 $\eta_i$ 是不随宽度改变的常数，可以逐层选择；缩放规则确定了宽度的幂次，这些常数仍需调优。

| 参数 | 初始化标准差 | SGD 学习率 | Adam 学习率 |
| :--- | :--- | :--- | :--- |
| 输入层 $W_1$ | $\sigma_1/\sqrt d$ | $\eta_1 n$ | $\eta_1$ |
| 隐藏层 $W_2$ | $\sigma_2/\sqrt n$ | $\eta_2$ | $\eta_2/n$ |
| 读出层 $W_3$ | $\sigma_3/n$ | $\eta_3/n$ | $\eta_3/n$ |

把宽度从 64 增至 256，读出层的初始化标准差缩小到原来的四分之一。保持这个宽度，切换 SGD 与 Adam，可以看到两者在输入层和隐藏层的学习率上有什么区别。

{{< mup_width >}}

Adam 按梯度的二阶矩归一化更新。在 $\epsilon$ 可忽略、梯度非退化的尺度分析下，归一化后的典型坐标更新为常数量级，实际步幅由学习率决定[^adam]。SGD 中补偿小梯度的输入层 $n$ 倍学习率，因此不能原样用于 Adam。

读出层采用独立零均值初始化、标准差按 $1/n$ 缩放时，初始输出通常随宽度缩小，训练中的输出更新仍可保持常数量级。若使用全零读出初始化，第一步的隐藏层梯度会为零。

<details class="technical-note">
<summary>$\mu\mathrm{P}$ 的存储坐标与有效权重</summary>

缩放因子可以放在存储参数或前向计算中。原作者公开的 `mup` 实现使用 `MuReadout`、`set_base_shapes` 和 `MuAdam` 配合工作{{< cite 35 >}}。

设相对基准模型的宽度倍率为 $r=n/n_0$。默认输出倍率下，`MuReadout` 存储参数 $V$，前向计算使用的有效权重是

$$
W_3=V/r.
$$

初始化经过 `set_base_shapes` 调整后，$V$ 的标准差相对基准模型保持不变，因此 $W_3$ 的标准差随宽度按 $1/r$ 缩小。`MuAdam` 对 $V$ 使用不随宽度变化的学习率，但 $\Delta W_3=\Delta V/r$，有效更新已经缩小了 $1/r$。隐藏矩阵有两个随宽度增长的维度，`MuAdam` 则直接将其参数组学习率除以 $r$。

上表与 `mup` 采用了不同的存储坐标。使用 `MuReadout` 与 `MuAdam` 时，手工将读出层学习率再除一次 $r$ 会重复缩放。普通 PyTorch 初始化之后，调用 `set_base_shapes` 完成尺度调整，再创建优化器；若在标记后重新初始化，应使用 `mup.init` 或显式遵守同一套尺度。注意力头数、参数共享方式或网络结构改变后，哪些维度随宽度增长也需要重新确认。

</details>

### 单步分层更新实验

实验用 NumPy 实现上述 MLP 并手算梯度。固定一批训练数据和一批探测输入，宽度取 32、64、128、256、512、1024，每个宽度运行 16 个随机种子。计算一次 SGD 更新后，固定该层输入特征，仅替换这一层权重，测量预激活的变化：

$$
(\Delta W_1)x,\qquad
(\Delta W_2)h_1,\qquad
(\Delta W_3)h_2.
$$

纵轴是这些变化在探测批量上的 RMS，即所有坐标平方均值的平方根，统计值按坐标数量归一化。SP 基线对三层使用同一个、不随宽度变化的学习率；$\mu\mathrm{P}$ 则按上表逐层缩放。

<figure>
<picture>
<source media="(max-width: 600px)" srcset="/images/mup/coordinate-check-mobile.svg">
<img src="/images/mup/coordinate-check.svg" loading="lazy" decoding="async" alt="固定数据与 SGD 基准步长时，SP 的输入层直接更新随宽度缩小，隐藏层与读出层更新增大；μP 的三个面板大致水平。">
</picture>
</figure>

图中实线为 $\mu\mathrm{P}$，虚线为标准参数化 SP；线表示 16 个种子的中位数，阴影表示四分位区间。宽度从 32 增至 1024 时，SP 输入层的直接更新约缩至原来的 0.17 倍，隐藏层增至 4.30 倍，读出层增至 24.59 倍；$\mu\mathrm{P}$ 三者分别约为 1.06、0.99、0.88 倍。这里比较各层随宽度变化的趋势，不同层的绝对高度可以不同。

降低 SP 的全局学习率虽然能压低读出层更新，也会进一步缩小输入层已经很小的更新。$\mu\mathrm{P}$ 通过逐层缩放，同时控制这几种宽度依赖。

<details class="technical-note">
<summary>实验设置、代码与数据</summary>

实验使用平方损失、输入维度 16、训练批量 32、探测批量 64，基准步长为 $10^{-3}$。输入为固定的高斯样本，目标由固定的非线性教师函数生成，并包含常数偏置，使初始批量的输出梯度不会因强制去均值而抵消。SP 与 $\mu\mathrm{P}$ 共享基础随机权重，前两层初始化相同；读出标准差分别为 $1/\sqrt n$ 与 $1/n$。二者的初始输出分布并不相同，所以这张图也不是性能优劣的比较。

实验将各层初始化常数设为 1，SGD 表里的三个 $\eta_i$ 都取同一个 `eta`，以观察宽度幂次的作用。$\mu\mathrm{P}$ 的更新为：

```python
# W1: (n, d), W2: (n, n), W3: (1, n)
# g1, g2, g3 are gradients of the same mean squared loss.
W1 -= eta * n * g1
W2 -= eta * g2
W3 -= eta / n * g3
```

SP 则对三层都使用 `eta`。完整脚本还包含中心有限差分检查，用来核对手写反向传播；本次检查的相对误差低于 $3\times10^{-10}$。

[下载完整 Python 脚本](/code/mup-coordinate-check.py) · [下载逐种子实验数据](/data/mup/coordinate-check.csv)。在装有 NumPy 与 Matplotlib 的环境中，进入下载目录运行：

```bash
python3 mup-coordinate-check.py --csv coordinate-check.csv --figure coordinate-check.svg
```

所有随机种子、数据生成方式与统计定义都保存在脚本中。

</details>

这个实验只检查单步、分层的直接更新。完整的 coordinate check 还需追踪多个训练步的激活，以及同一探测输入上联合更新前后的特征变化。数据导致的梯度抵消、有限宽度和小学习率都会影响曲线，曲线平坦本身不足以判定实现正确。

### 超参数迁移的验证

Tensor Programs V 将这一思路用于 $\mu$Transfer{{< cite 10 >}}。在小模型上搜索基准学习率，再按目标宽度换算各参数组的实际学习率。上面的 MLP 只做了单步检查。要判断学习率迁移得好不好，还需要看训练结束时的损失。

记候选基准学习率的集合为 $G$，源模型和目标模型的验证损失分别为 $L_s(\eta)$ 和 $L_t(\eta)$。先固定数据、深度、优化器、批量与训练步数，只改变宽度。若小模型选出 $\hat\eta_s$，在大模型上沿用它的**迁移代价**（transfer regret）为

$$
R_{s\to t}
=L_t(\hat\eta_s)-\min_{\eta\in G}L_t(\eta).
$$

两项损失都在目标模型上读。比如 Seo 等人把门控线性注意力与 Transformer 交替堆叠，在宽度 256、512、1024 上测试三个基准学习率，三个宽度都选中 1.0{{< cite 36 >}}。这里的 1.0 是基准值，按论文约定，宽度 1024 的隐藏矩阵实际学习率为 $1/1024$。

从 256 迁移到 1024，验证损失从 3.708 降到 3.450。这个差值是加宽后的变化。宽度 1024 上，沿用 1.0 和重新搜索都得到 3.450，所以网格内的迁移代价为零。把图的纵轴切到“超出各自最低值”，可以直接比较每条曲线偏离谷底的幅度。

{{< mup_transfer >}}

切到“改变训练步数”，看看同一篇论文中宽度为 2048 的 MHMH 混合模型。基准学习率从 1.0 改到 1.5，三个种子的平均验证损失在 2 万步时增加 $3.517-3.228=0.289$，到 6 万步时增加 $3.290-3.220=0.070$。两次扫描的最佳候选值相同，选偏一档的代价却很不一样。作者在 FineWeb-Edu 上还用 1.0 训练了 249 亿 token，只跑了一个学习率，这一项就无法计算迁移代价{{< cite 36 >}}。

开头的例子出自该文表 18。在固定宽度 1024、训练 2000 步的深度扫描中，48 层和 64 层都选中 1.0。到 128 层，最优候选值变成 1.5，沿用 1.0 只多损失 0.004 nat，约 0.09%。反倒是 96 层选中 0.7，沿用 1.0 多损失 0.043 nat，约 1.06%。这是单个种子的结果。评估这类差距时，还要看更换种子后的波动。

同一篇论文里的混合架构还有一个值得注意的现象。某些激活幅度随宽度而变，没通过作者的 coordinate check，但在 AdamW 下，多个宽度仍选中了同一个基准学习率{{< cite 36 >}}。调试时可以用逐层检查定位异常，最终的迁移代价要从目标模型的损失曲线上读。

<details class="technical-note">
<summary>为什么两条损失曲线可以不重合？</summary>

设 $\eta_t^*$ 是目标网格中的最优点，$d(\eta)=L_t(\eta)-L_s(\eta)$。如果 $\hat\eta_s$ 在同一网格上使源损失最小，那么 $L_s(\hat\eta_s)\le L_s(\eta_t^*)$。代入定义就得到

$$
\begin{aligned}
R_{s\to t}
&\le d(\hat\eta_s)-d(\eta_t^*)\\
&\le \max_G d-\min_G d.
\end{aligned}
$$

若整条曲线只上下平移，$d$ 是常数，迁移代价恰好为零。若源模型的搜索结果离网格最小损失还差 $\delta_s$，上界再加 $\delta_s$。这个不等式只用到了最小值的定义，对已测网格之外的点没有约束。

把有限网格换成连续区间，就要问误差对哪个变量一致地小。Altrock 和 Dereich 考察的是输入 $x$。在高斯初始化、固定有限计算图和训练步数，以及相应的正则性和宽度比例假设下，他们能在整个紧输入集上同时控制有限宽 $\mu\mathrm{P}$ 网络与极限模型之间的误差{{< cite 47 >}}。要比较两个宽度各自选出的学习率，上面的不等式需要控制的变量则是 $\eta$。

Mekhzoum 证明了一类 $\mu\mathrm{P}$ MLP 的终点损失在紧学习率区间上一致依概率收敛{{< cite 37 >}}。这里固定数据、深度和全批量梯度下降步数，只训练隐藏矩阵，且激活函数及其前两阶导数连续有界。当源宽度和目标宽度都增大、源搜索误差趋于零，迁移代价也依概率趋于零。要让选出的学习率本身收敛到同一个值，论文另假设极限曲线有唯一的内部最小点。

Wen 等人对多项式激活与损失的 MLP 给出了更细的结果{{< cite 38 >}}。在固定训练步数、极限极小点唯一且位于内部、曲率为正和损失波动非退化等条件下，最优学习率相对极限值的偏差为 $O_{\mathbb P}(n^{-1/2})$，相应的局部二次损失代价为 $O_{\mathbb P}(n^{-1})$。直观上，谷底附近的一阶项为零，横向误差要平方才进入损失。论文对训练步数随宽度增长的分析用的是另一个随机特征模型。上面的 ReLU MLP 和后面的 Transformer 都超出了这些定理的直接适用范围。

</details>


## 三、后续发展

若要把一个 12 层的 Transformer 扩到 48 层，既可以增加 36 层新参数，也可以把原来的 12 层重复执行四次。这两种做法的前向计算量相近，同一组权重收到的梯度却不同。先从单个矩阵的更新看起。

### 谱条件

Tensor Programs V 用配套的初始化与更新规则实现宽度方向的超参数迁移{{< cite 10 >}}。A Spectral Condition for Feature Learning 进一步用权重矩阵和更新矩阵的谱范数组织这些规则{{< cite 14 >}}，把参数尺度与特征学习联系起来。

参数更新对特征的直接作用是 $(\Delta W)h$。对于 $n_{\rm out}\times n_{\rm in}$ 的矩阵，欧氏范数不等式给出

$$
\operatorname{RMS}((\Delta W)h)
\leq \|\Delta W\|_{\rm op}
\sqrt{\frac{n_{\rm in}}{n_{\rm out}}}
\operatorname{RMS}(h).
$$

谱范数 $\|\cdot\|_{\rm op}$ 衡量矩阵对输入方向可能产生的最大放大，形状因子则把向量总范数换成坐标 RMS。这个范数不等式只有上界信息，不能保证特征更新随宽度增加仍不消失，也不能推出有限宽模型的最优学习率一致。实际更新还取决于输入与更新方向的关系。

### 深度缩放

深度增长时，更多残差分支的贡献会在表示中累积。宽度方向的缩放规则没有规定这些分支的尺度及其相互作用。

Depth-$\mu\mathrm{P}$ 在 Tensor Programs VI 中研究先取无限宽、再取无限深的残差网络极限{{< cite 11 >}}。除了特征更新的大小，它还关注不同深度位置产生的特征是否足够多样。

其中，每个残差块只有一层计算时的结果有明确的结构条件。论文也讨论了所研究参数化在更复杂残差块中的限制，因而不能将单层分支的结论直接用于任意 Transformer。

CompleteP 研究深 Transformer 的计算效率{{< cite 13 >}}。即使基准学习率能够跨深度迁移，某些参数化的残差块对块内参数的响应仍可能在大深度极限下趋于线性化。CompleteP 将避免这种惰性作为额外设计条件，结合深度方向的超参数迁移与更充分的特征学习。这里的块内线性化与整个网络进入固定 NTK 极限不同。

Zheng 等人将谱条件扩展到宽度与深度的联合缩放，在残差块内变换数固定时，分别分析单变换和多变换分支{{< cite 15 >}}。CompleteP for RL 在强化学习的控制任务中考察这种参数化{{< cite 16 >}}。与固定数据集上的监督学习不同，策略更新会改变采样分布，特征学习也随这一过程演化。

再看同一个块内部。把归一化吸收到注意力映射 $A$ 和前馈映射 $M$ 里，一个串行 Transformer 块可以写成

$$
\begin{aligned}
h &= x+c_L A(x),\\
x' &= x+a_L A(x)+b_L M(h).
\end{aligned}
$$

通常取 $c_L=a_L$。调小 $a_L$ 能控制沿深度累积的残差，也顺带减小了同一块里 MLP 能看到的注意力输出。Yao 等人用 $M(x+c_L A(x))-M(x)$ 衡量 MLP 读到和没读到注意力输出时的差别{{< cite 39 >}}。在他们的初始化与单步梯度更新分析中，沿用这一绑定时，交互的累积效应在 Depth-$\mu\mathrm{P}$ 和 CompleteP 下都会随深度衰减。把 $c_L$ 单独设为常数量级，在相应的稳定性条件下可以保留交互。即使残差流的尺度稳定，仍然值得检查块内的信息传递。

### 共享权重与循环次数

把共享段中拥有独立参数的层数记为 $L$，整段执行的轮数记为 $R$。若每轮的残差都是同一个向量 $u$，累加后就是 $Ru$。若各轮的残差相互独立、均值为零且二阶矩相同，和的均方根只增长到 $\sqrt R$ 倍。共享权重会让各轮的输出相关，不能直接套用独立求和的估计。

固定宽度，令 $m_L=L/L_0$、$m_R=R/R_0$。Loop-$\mu\mathrm{P}$ 对注意力和前馈分支的残差都乘 $m_R^{-1}m_L^{-1/2}$，隐藏矩阵的 AdamW 学习率只乘 $m_L^{-1/2}$，没有再除以轮数{{< cite 40 >}}。用 12 层、1 轮作基准，48 层各执行一次时，两项倍率都是 $1/2$。换成 12 层执行四轮，残差倍率是 $1/4$，隐藏矩阵学习率保持不变。

Loo-P 沿用 $m_R^{-1}$，把独立层数方向改成 CompleteP 的 $m_L^{-1}$，再用归一化系数分配不同模块和各轮的残差贡献{{< cite 41 >}}。在宽度固定时，它的隐藏矩阵学习率对 $L$ 和 $R$ 都不做修正。

{{< mup_loop >}}

两篇论文迁移的都是**基准**学习率。Wang 等人的图 4 中，$L$ 从 12 增至 48、$R$ 从 1 增至 8，所测组合都选中 $1.25\times10^{-3}$，但 48 层的隐藏矩阵实际用的是 $6.25\times10^{-4}$。Xu 等人在另一套语言模型上测试六组深度和轮次。每组都扫了五档学习率，平均验证损失最低的都是 0.01330{{< cite 40 41 >}}。两个研究使用的数据、结构和搜索网格都有差异，单看这两个结果无法判断哪一个深度指数更好。

### 模块与注意力

即使总宽度一样，改变注意力头数、KV 共享方式或模块倍率，也会改变参数对特征的作用。一个 Transformer 包含注意力、前馈层、归一化和残差分支，它们未必适合共用同一组倍率。

Mlodozeniec 等人的 Complete(d)P 把学习率、AdamW 参数、权重衰减、初始化和残差乘子一起纳入逐模块调参{{< cite 17 >}}。他们先在 50M 参数、16 亿 token 上调参，再将逐模块配置与全局配置都迁移到 7.2B 模型。按达到相同损失所需的训练量比较，逐模块配置带来 $1.32\times$ 的加速。这个数字衡量的是训练效率，不能解释成硬件每秒处理的 token 数增加了 32%。其中批量和时长的换算还依赖随机微分方程（SDE）近似及所用调度。

GQA-$\mu\mathrm{P}$ 针对分组查询注意力分析投影结构与参数缩放{{< cite 18 >}}，引入期望算子范数（expected operator norm），处理 KV 头重复形成的秩亏有效投影，并研究不同重复系数之间的学习率迁移。KV 头共享方式带来的差异，无法仅由模型的隐藏宽度描述。

### 优化器与有限宽度修正

Muon is Scalable for LLM Training 通过权重衰减和更新尺度调整，将 Muon 用于大规模语言模型训练{{< cite 19 >}}。经过矩阵预条件或正交化以后，更新随矩阵形状变化的规律也会改变。

Extending $\mu\mathrm{P}$ 用谱条件为多种优化器推导宽度缩放规则{{< cite 20 >}}；Xu 等人从矩阵算子范数下的优化几何出发，研究行列归一化与宽度迁移{{< cite 21 >}}。这些分析把优化器的更新方向、矩阵形状和学习率尺度放在一起考察，不能直接沿用普通 SGD 的坐标缩放公式。

即使渐近尺度匹配，有限宽度下的最优学习率仍可能漂移。Qiu 等人研究 Shampoo、SOAP 和 Muon 的学习率及权重衰减迁移，并分析分块与显式谱归一化对有限宽偏差的修正{{< cite 22 >}}。修正效果依赖优化器和块大小，叠加这些操作并不一定带来收益。

训练中的尺度控制也有不同做法。Muon++ 研究在学习率与谱间隙等条件下维持 $\mu\mathrm{P}$ 的谱条件{{< cite 23 >}}，Spectral Sphere Optimizer（SSO）则对隐藏层二维权重及其更新施加模块级谱范数约束{{< cite 24 >}}。Learnable Multipliers 让矩阵、行或列的倍率参与学习，以调整特征尺度{{< cite 25 >}}；这减少了前向及权重衰减乘子的手工调节需求，逐模块学习率乘子仍需调优。

HyperP 围绕 Frobenius 球面上的 MuonH 优化，研究宽度、深度、token 预算与 MoE 粒度之间的迁移{{< cite 26 >}}。其宽深分析包含近似各向同性、小步长等条件；随 token 预算调整学习率的关系则来自特定模型与预算范围的经验拟合。

同样写作 Muon，最后一步如何归一化也会改变宽度幂次。以 $n\times n$ 的隐藏矩阵为例，若正交化后得到 $Q$，满足 $Q^\top Q=I$，则 $\lVert Q\rVert_F=\sqrt n$，元素的 RMS 为 $1/\sqrt n$。若实现再把 RMS 调到常数，更新方向就多了一个与 $\sqrt n$ 成正比的因子。要保持同一个实际更新，外面的学习率得相应缩小。

Qiu 等人的 AutoP 从训练程序推导缩放指数{{< cite 42 >}}。对循环 Transformer，它得到与 Loo-P 一致的全局残差倍率 $(LR)^{-1}$，其中 $L$ 是独立层数，$R$ 是执行轮数。对 [Hyperball](/blog/posts/hyperball/)，相对学习率还要乘球面半径才得到投影前的步长。作者放宽投影中的一项约束，得到相对学习率按 $1/\sqrt n$ 缩放的规则。在两个残差块的 Transformer 上，宽度从 64 增至 1024，AdamH 的最佳基准学习率保持不变，MuonH 的变化在两倍以内。

### MoE 与路由学习

MoE 增加了专家数、专家隐藏维度和每个 token 激活的专家数 top-$K$ 等缩放变量。早期的 $\mu$-Parametrization for Mixture of Experts 在固定专家数与 top-$K$、专家隐藏维度随模型宽度同比增长的设定下研究宽度迁移{{< cite 27 >}}。当专家粒度也变化时，这套结果不能直接照搬。

后续工作开始联合分析这些变量。Jiang 等人利用动态均值场理论研究模型宽度、深度、专家数及专家隐藏维度的扩展；其中增加专家数的分析保持激活专家数与总专家数的比例不变{{< cite 28 >}}。How to Scale Mixture-of-Experts 区分三种联合缩放区间，提出最大尺度稳定参数化 MSSP，并指出在这些设定中，最大更新条件本身不足以保证稳定的学习率迁移{{< cite 29 >}}。Complete-muE 则通过 dense FFN、全专家激活的 dense MoE 到 sparse MoE 的映射，研究从密集模型向稀疏模型的近最优超参数迁移{{< cite 30 >}}。

Why Routers Freeze 在固定专家数的无限宽极限下分析路由饱和、对称性与专家专门化{{< cite 31 >}}，并讨论趋于零的路由 logits 有限宽波动如何仍然决定 Top-$K$ 选择、打破专家间的对称性。专家激活的尺度稳定，并不直接约束这些路由学习行为。

### 训练预算

小模型训练多少 token，也会影响最优学习率。Zhou 等人考察模型规模、深度、权重衰减和训练 token 总量（token horizon）对最优学习率的影响，并比较拟合与迁移方法{{< cite 32 >}}，报告了所测迁移配方在大规模预训练中的局限。

Tarlton 在采用 CompleteP 的小型 GPT 上把宽度和时长拆开考察{{< cite 43 >}}。隐藏矩阵使用 Muon，更新的 RMS 与 AdamW 匹配。记 $m=n/128$，固定 4 层、1000 步，宽度从 128 增至 1024。按 $1/m$ 调整隐藏矩阵学习率时，复用最窄模型所选基准学习率的最大代价为 0.008 nat，按 $1/\sqrt m$ 调整时为 0.024 nat。表 2 的代价来自最佳候选和相邻两点的局部二次拟合，与前面直接读取网格值的算法略有不同。

现在固定宽度 128，把训练从 1000 步延长到 4000 步。图 5 中拟合得到的 $\log_2\eta^*$ 从 $-5.35$ 降到 $-7.29$，即最优基准学习率降至原来的约四分之一。按宽度换算后，还要单独验证训练时长。文中模型最大只有 59M，长训练的搜索网格也有变化，不能从这两个点推出通用的时长指数。

即使沿用同一种优化器，时长指数也可能需要重估。Xiong 等人把 HyperP 用到循环 Transformer 上，在 60M 和 1B 的模型上重新拟合 MuonH 峰值学习率随 token 数 $D$ 变化的因子 $D^{-\gamma}${{< cite 44 >}}。在这组扫描中，$\gamma=0.40$ 时各组相对拟合最优损失的偏差都在 0.06% 以内，沿用 0.32 时，1B 模型在最长预算上偏高了 0.45%。这是用同一批扫描校准和衡量的拟合误差。

Scaling with Collapse 研究 $\mu\mathrm{P}$ 下不同规模训练损失曲线的近似重合{{< cite 33 >}}。其设置保持学习率日程、每参数 token 数（TPP）和归一化 AdamW 时间尺度一致，将横轴换成训练完成比例，并用最终损失归一化纵轴。这一归一化用于训练诊断与调参早停，曲线重合依赖上述预算和优化设置。

Let's Scale Step by Step 将模型规模迁移与 token-horizon 校准分步应用于采用 Muon 和多头潜在注意力（MLA）的 MoE{{< cite 34 >}}：在激活专家数和每个专家的隐藏维度固定时，联合扩大模型宽度和总专家数，再用经验规律外推更长的训练预算。宽度迁移与训练时长校准是两个步骤，前者的结果不能代替对后者及其组合效果的验证。

Bienenelfe-Mini 则展示了怎样把这两步用到训练中{{< cite 45 >}}。团队在代理模型上扫描学习率和批量，用 $\mu\mathrm{P}$ 修正宽度差异，再把预算关系外推到 3.2T token。之后继续训练 6.8T token 时，他们保持学习率不变，把全局批量扩大四倍。这样的技术报告记录了最终采用的配置。要知道另一档学习率是否更好，仍需目标模型上的对照。

### 批量与局部更新

若每个工作节点先在本地更新若干步，再合并参数，增大全局批量还有两种不同做法。设节点数为 $M$，每个节点的批量为 $b$，则每个本地训练步总共处理 $B=Mb$ 个样本。DistP 将 $\mu\mathrm{P}$ 的迁移规则扩展到这种局部更新训练{{< cite 46 >}}。

固定 token 预算和同步间隔，把 $b$ 或 $M$ 增至四倍，都会使每个节点的更新步数减至四分之一。增大 $b$ 时，本地梯度的噪声标准差近似减半。在论文采用的 Adam SDE 近似下，本地学习率翻倍能同时保持噪声尺度与有效训练时长。若只增加节点，本地每步仍只看 $b$ 个样本，同样翻倍就会放大本地噪声。此时还需要考虑合并更新时使用的外层优化器。

### 数值精度

u-$\mu\mathrm{P}$ 将最大更新参数化与 Unit Scaling 结合{{< cite 12 >}}，以权重、激活和梯度在初始化时接近单位尺度为目标，协调低精度训练和超参数迁移。这个目标依赖推导缩放因子时的统计假设；论文也观察到，注意力引入的相关性会使部分中间张量在初始化时就偏离单位尺度。因此，它并不保证所有张量从初始化到整个训练过程都严格保持单位方差。

回到开头那个从 1.0 变成 1.5 的例子。知道这两个数，只能说最佳候选值变了。知道沿用 1.0 的代价是 0.004 nat，才可以拿它和不同种子的波动、继续搜索的成本放在一起比较。读一篇迁移论文时，我会先看它固定了哪些量，接着看基准学习率如何换算到每层，最后看目标模型上有没有足以算出这笔代价的对照。

相关论文、代码和阅读材料持续整理在 [Awesome-Initialization 的 $\mu\mathrm{P}$ 专区](https://github.com/JiwenJ/Awesome-Initialization#mup)。

## 引用本文

{{< cite_article >}}


[^reading]: 第一部分对两种均值场路线的区分，参考了 LawrenceC 的 [Maybe I was too harsh on deep learning theory (three days ago)](https://www.lesswrong.com/posts/6SRq7mZ97Dwuavwb6/maybe-i-was-too-harsh-on-deep-learning-theory-three-days-ago)。公式与技术结论引用对应的原始论文。

[^scales]: 文中的量级分析把数据、输入维度和相应训练时间约定固定。若这些量也随宽度变化，需要重新分析。上文重参数化的学习率推导针对数据损失的普通 SGD，额外正则项与 Adam 更新需要单独处理。

[^gp]: Matthews 等人的 [Gaussian Process Behaviour in Wide Deep Neural Networks](https://arxiv.org/abs/1804.11271) 也研究了深网络的高斯过程极限，各项工作的取极限方式与假设有所不同。

[^time]: 若训练时间、学习率或其他尺度也随宽度增长，结论可能变化。有限宽网络可以偏离 NTK 极限，并学习新的特征。

[^mf-init]: 对独立零均值的初始化贡献，均值场的初始输出波动通常随宽度缩小；这与训练中的非退化特征变化相容。

[^adam]: 这里指不含权重衰减的 Adam 尺度分析，假设 $\epsilon$ 相对二阶矩平方根足够小，或随参数坐标一致调整。若 $w=s\theta$ 且 $s>0$，梯度归一化理想情形下有 $\eta_w=s\eta_\theta$，而 SGD 是 $\eta_w=s^2\eta_\theta$。保留 $\epsilon$ 时，还需匹配 $\epsilon_\theta=s\epsilon_w$。实际 `MuAdam` 不会自动替用户缩放 $\epsilon$；AdamW 的解耦权重衰减也需要另行匹配。
