---
title: "Looped Transformer：第二轮到底在算什么？"
date: "2026-12-31T00:00:00+08:00"
lastmod: "2026-12-31T14:27:00+08:00"
author: ["Jiwen Jiang"]
description: "从共享权重到复用中间结果，沿着一轮计算看模型如何训练、何时退出，以及推理成本花在了哪里。"
summary: "第二轮在修正答案，还是接着第一轮往下算？从 Looped MoE 到 HRM、TRM，讨论共享梯度、深度外推、模型改造和推理加速。"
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
    title: "Looped Transformers: From Parameter Efficiency to Inference-Time Scaling"
    authors: "Yulin Li"
    source: "arXiv:2612.21644v4，导言、组合与修正"
    url: "https://arxiv.org/abs/2612.21644v4"
  - id: 3
    title: "Universal Transformers"
    authors: "Mostafa Dehghani, Stephan Gouws, Oriol Vinyals, Jakob Uszkoreit, Łukasz Kaiser"
    source: "ICLR 2019，arXiv:1807.03819v3，§2"
    url: "https://arxiv.org/abs/1807.03819v3"
  - id: 4
    title: "ALBERT: A Lite BERT for Self-supervised Learning of Language Representations"
    authors: "Zhenzhong Lan, Mingda Chen, Sebastian Goodman et al."
    source: "arXiv:1909.11942v6，§3，跨层共享"
    url: "https://arxiv.org/abs/1909.11942v6"
  - id: 5
    title: "Training Large Language Models to Reason in a Continuous Latent Space"
    authors: "Shibo Hao, Sainbayar Sukhbaatar, DiJia Su et al."
    source: "arXiv:2412.06769v4，连续思维与输入位置"
    url: "https://arxiv.org/abs/2412.06769v4"
  - id: 6
    title: "Recurloop Transformer: Superposition Across Depth and Tokens"
    authors: "Wenjun Feng, Yifei Shen, Hao Liu et al."
    source: "arXiv:2612.03907v1，深度循环与跨 token 反馈"
    url: "https://arxiv.org/abs/2612.03907v1"
  - id: 7
    title: "Introducing Inkling 2 Mini"
    authors: "Thinking Machines Lab"
    source: "2026-11-20，Architecture and training"
    url: "https://thinkingmachines.ai/news/inkling-2-mini/"
  - id: 8
    title: "Inkling 2 Mini Model Card"
    authors: "Thinking Machines Lab"
    source: "2026-11-20，Architecture type 与 Parameters"
    url: "https://thinkingmachines.ai/model-card/inkling-2-mini/"
  - id: 9
    title: "Scaling up Test-Time Compute with Latent Reasoning: A Recurrent Depth Approach"
    authors: "Jonas Geiping, Sean McLeish, Neel Jain et al."
    source: "arXiv:2502.05171v2，§3–4"
    url: "https://arxiv.org/abs/2502.05171v2"
  - id: 10
    title: "Interpreting Inkling 2 Mini"
    authors: "Andrew Lee, Kamesh Krishnamurthy, Jack Merullo et al."
    source: "Goodfire，2026-11-20，图 2"
    url: "https://www.goodfire.com/research/interpreting-inkling-2-mini"
  - id: 11
    title: "Inkling 2 Mini Base"
    authors: "Thinking Machines Lab"
    source: "模型发布，2026-12-11"
    url: "https://thinkingmachines.ai/news/inkling-2-mini-base/"
  - id: 12
    title: "Looped Transformers: Inkling 2 Mini"
    authors: "Johnny Lin"
    source: "Neuronpedia，2026-12-23，逐轮诊断工具"
    url: "https://www.neuronpedia.org/blog/looped-transformers"
  - id: 13
    title: "GLM-5.4: Toward Generalized Coding with Our First Loop Transformer"
    authors: "Z.ai"
    source: "2026-11-23，The Loop Architecture"
    url: "https://z.ai/blog/glm-5.4?lang=en"
  - id: 14
    title: "SGLang and Miles Add Day-0 Support for GLM-5.4"
    authors: "SGLang & Miles Team"
    source: "2026-12-23，图 1–2"
    url: "https://www.sglang.io/blog/glm-5.4-day0-support"
  - id: 15
    title: "One Model to Loop Them All: Elastic Latent Recurrence for Language Models"
    authors: "Faisal Ladhak, Shantanu Acharya, Santiago Akle Serano et al."
    source: "arXiv:2610.12582v1，弹性循环深度训练"
    url: "https://arxiv.org/abs/2610.12582v1"
  - id: 16
    title: "Dory2.0 4B: A Looped Language Model That Teaches Itself"
    authors: "Faisal Ladhak, Shantanu Acharya, Adi Renduchintala et al."
    source: "NVIDIA，2026-12-22，图 1–5、图 8"
    url: "https://research.nvidia.com/labs/nemotron/dory2.0/"
  - id: 17
    title: "OmegaLoop: Towards Scalable Deep Looping in Language Models"
    authors: "Jingbo Zhou, Huan Ma, Xinjiang Lu et al."
    source: "arXiv:2612.35519v1，§2，式 (3)–(4)"
    url: "https://arxiv.org/abs/2612.35519v1"
  - id: 18
    title: "HelixLoop: Scaling Looped Transformers with Loop Transition Blocks"
    authors: "Muhan Xiao, Shijian Li"
    source: "arXiv:2612.24497v1，§3.3，轮次之间的状态转换"
    url: "https://arxiv.org/abs/2612.24497v1"
  - id: 19
    title: "DeltaLoop: Controlling Residual Writes in Looped Transformers"
    authors: "Yunkai Chai, Jiasong Han, Tong Zhu et al."
    source: "arXiv:2612.22671v1，图 2，注意力写入控制"
    url: "https://arxiv.org/abs/2612.22671v1"
  - id: 20
    title: "Parcae: Scaling Laws For Stable Looped Language Models"
    authors: "Hayden Prairie, Zachary Novack, Taylor Berg-Kirkpatrick, Daniel Y. Fu"
    source: "arXiv:2604.12946v1，§3–4，表 1"
    url: "https://arxiv.org/abs/2604.12946v1"
  - id: 21
    title: "A Mechanistic Analysis of Looped Reasoning Language Models"
    authors: "Hugh Blayney, Álvaro Arroyo, Johan Obando-Ceron et al."
    source: "arXiv:2604.11791v2，§3，命题 3.1、图 3"
    url: "https://arxiv.org/abs/2604.11791v2"
  - id: 22
    title: "Deep Equilibrium Models"
    authors: "Shaojie Bai, J. Zico Kolter, Vladlen Koltun"
    source: "arXiv:1909.01377v2，不动点与隐式微分"
    url: "https://arxiv.org/abs/1909.01377v2"
  - id: 23
    title: "SenseNova-Loop-9B"
    authors: "SenseNova"
    source: "官方模型卡，Architecture"
    url: "https://huggingface.co/sensenova/SenseNova-Loop-9B/blob/main/README.md"
  - id: 24
    title: "Scaling Looped Language Models: Regularization and Efficiency in Depth"
    authors: "Boyi Zeng, Jianyu Wei, Bo Yang et al."
    source: "arXiv:2612.13385v1，§2–4、附录 E"
    url: "https://arxiv.org/abs/2612.13385v1"
  - id: 25
    title: "Looped Transformers: Architecture, Training, and Inference"
    authors: "Minh Le, Truong Giang Doan, Bao-Ngoc Dao et al."
    source: "arXiv:2611.35712v2，架构、训练与推理综述"
    url: "https://arxiv.org/abs/2611.35712v2"
  - id: 26
    title: "How Much Is One Recurrence Worth? Iso-Depth Scaling Laws for Looped Language Models"
    authors: "Kristian Schwethelm, Daniel Rueckert, Georgios Kaissis"
    source: "arXiv:2604.21106v4，图 1、附录 G.5"
    url: "https://arxiv.org/abs/2604.21106v4"
  - id: 27
    title: "Loop the Loopies!"
    authors: "Zitian Gao, Yilong Chen, Yihao Xiao et al."
    source: "arXiv:2607.16051v3，§2.4，预训练成本口径"
    url: "https://arxiv.org/abs/2607.16051v3"
  - id: 28
    title: "SMELT: Scaling Laws for Compute-Matched MoE Looped Transformers"
    authors: "Shaowen Wang, Ge Zhang, Kairong Luo et al."
    source: "arXiv:2609.01343v3，论文第 11 页"
    url: "https://arxiv.org/abs/2609.01343v3"
  - id: 29
    title: "Reasoning with Latent Thoughts: On the Power of Looped Transformers"
    authors: "Nikunj Saunshi, Nishanth Dikkala, Zhiyuan Li, Sanjiv Kumar, Sashank J. Reddi"
    source: "ICLR 2025，arXiv:2502.17416v1，定理 5.4"
    url: "https://arxiv.org/abs/2502.17416v1"
  - id: 30
    title: "Do Loops Count as Reasoning Steps? On the Nature of Recurrence in Pretrained Looped Language Models"
    authors: "Siqi Zhu, Zhanyang Jin, Suozhi Huang, Jiaxuan You"
    source: "arXiv:2612.25599v1，§3、图 2–3"
    url: "https://arxiv.org/abs/2612.25599v1"
  - id: 31
    title: "Depth Without Composition: Why Pretrained Looped Language Models Fail Latent Two-Hop Reasoning"
    authors: "Ramraj Chandradevan, Sayontan Ghosh"
    source: "arXiv:2612.17704v1，§5.1–5.3、图 5"
    url: "https://arxiv.org/abs/2612.17704v1"
  - id: 32
    title: "Latent Chain-of-Thought? Decoding the Depth-Recurrent Transformer"
    authors: "Wenquan Lu, Yuechuan Yang, Kyle Lee et al."
    source: "arXiv:2507.02199v2，Logit Lens 与 Coda Lens"
    url: "https://arxiv.org/abs/2507.02199v2"
  - id: 33
    title: "The Jacobian lens meets recurrence: Can we still monitor AI that thinks in loops?"
    authors: "Wenlong Wang, Fergal Reid"
    source: "Fin AI Research，2026-12-07"
    url: "https://fin.ai/research/the-jacobian-lens-meets-recurrence"
  - id: 34
    title: "From Weight Sharing to Circuit Reuse: Enabling Silent Serial Computation in Looped Transformers"
    authors: "Boxuan Jiang, Lingyu Li, Yan Teng, Xia Hu"
    source: "arXiv:2612.46180v1，§5、表 1"
    url: "https://arxiv.org/abs/2612.46180v1"
  - id: 35
    title: "Shared Weights, Selected Computations: How Looped Transformers Route What Each Loop Does"
    authors: "Jiaju Wu, Yi Hu, Muhan Zhang"
    source: "arXiv:2609.39892v1，图 2、§5"
    url: "https://arxiv.org/abs/2609.39892v1"
  - id: 36
    title: "Thinking is Talking: Looped Transformers Natively Support Latent Communication"
    authors: "Jiaheng Chen"
    source: "arXiv:2612.16395v1，跨实例的状态传递"
    url: "https://arxiv.org/abs/2612.16395v1"
  - id: 37
    title: "Looped Transformers for Length Generalization"
    authors: "Ying Fan, Yilun Du, Kannan Ramchandran, Kangwook Lee"
    source: "arXiv:2409.15647v5，图 3、算法任务"
    url: "https://arxiv.org/abs/2409.15647v5"
  - id: 38
    title: "When Do Two Hops Suffice? Learning Reusable Composition in Looped Transformers"
    authors: "Ru Wang, Gouki Minegishi, Yivan Zhang et al."
    source: "arXiv:2612.15632v1，等待状态与长度外推"
    url: "https://arxiv.org/abs/2612.15632v1"
  - id: 39
    title: "A Formal Comparison Between Chain of Thought and Latent Thought"
    authors: "Kevin Xu, Issei Sato"
    source: "arXiv:2509.25239v3，§3–4，ICML 2026"
    url: "https://arxiv.org/abs/2509.25239v3"
  - id: 40
    title: "Bypassing the Exponential Dependency: Looped Transformers Efficiently Learn In-context by Multi-step Gradient Descent"
    authors: "Bo Chen, Xiaoyu Li, Yingyu Liang, Zhenmei Shi, Zhao Song"
    source: "arXiv:2410.11268v2，定理 1.1 与 4.5"
    url: "https://arxiv.org/abs/2410.11268v2"
  - id: 41
    title: "How Depth Growth and Looping Shape In-Context Learning in Language Models"
    authors: "Ferdinand Kapl, Kaitlin Maile, Stefan Bauer, Johannes von Oswald"
    source: "arXiv:2610.31421v1，图 6，归纳头消融"
    url: "https://arxiv.org/abs/2610.31421v1"
  - id: 42
    title: "Looped Transformers as Optimizers"
    authors: "Yulong Huang, Chen Jiang, Zhanpeng Zhou et al."
    source: "arXiv:2609.37379v1，§3–4，表 1"
    url: "https://arxiv.org/abs/2609.37379v1"
  - id: 43
    title: "LoopTitan #211：按部件原始梯度值"
    authors: "LoopTitan 项目"
    source: "公开诊断记录，M3-Muon，五个检查点"
    url: "https://github.com/datamllab/LoopTitan/issues/211#issuecomment-6847548706"
  - id: 44
    title: "Loop-μP: Residual Scaling and Hyperparameter Transfer in Looped Transformers"
    authors: "Shaowen Wang, Bingrui Li, Tansheng Zhu et al."
    source: "arXiv:2606.18524v3，表 1、图 4"
    url: "https://arxiv.org/abs/2606.18524v3"
  - id: 45
    title: "When Gradient Disagreement Improves Prediction in Looped Networks"
    authors: "Xinyu Tian, Xiaotong Shen"
    source: "arXiv:2611.35881v1，§III，式 (1)"
    url: "https://arxiv.org/abs/2611.35881v1"
  - id: 46
    title: "Why Looped MoE and Matrix Optimizers Need Co-Design: Triple-Budget Controls, Gradient Asymmetry, and Stage 0 Protocol"
    authors: "Feiyang Liu"
    source: "预注册方案，2026-12-10 更新"
    url: "https://zaychikliu.github.io/blog/2026/loop-optimizer-codesign-stage0-protocol/"
  - id: 47
    title: "How to build and train your recurrent-depth model: A fixed-point perspective"
    authors: "Thomas Pethick"
    source: "arXiv:2611.31513v1，§4–6，算法 1"
    url: "https://arxiv.org/abs/2611.31513v1"
  - id: 48
    title: "Loo-P beyond Language: Scaling Looped Transformers with Structured Residuals"
    authors: "Yiran Xu, Yawen Luo, Hanwen Jiang et al."
    source: "arXiv:2611.36567v1，图 1、附录 A"
    url: "https://arxiv.org/abs/2611.36567v1"
  - id: 49
    title: "How Much Gradient Does Truncated Backprop Lose in Looped Transformers?"
    authors: "Aur Shalev Merin"
    source: "arXiv:2610.28871v1，§2–4，截断梯度的定义"
    url: "https://arxiv.org/abs/2610.28871v1"
  - id: 50
    title: "Truncate or Not? A Scaling Study of Looped Transformers with Truncated Backpropagation"
    authors: "Xuyuan Xiong, Siyu Chen, Zihan Shao et al."
    source: "arXiv:2610.26030v2，§5–6"
    url: "https://arxiv.org/abs/2610.26030v2"
  - id: 51
    title: "Deeper Backpropagation or More Updates? Training Looped Language Models Across Budgets"
    authors: "Jiarun Shen, Xiao Li"
    source: "arXiv:2610.38422v1，表 1、图 2"
    url: "https://arxiv.org/abs/2610.38422v1"
  - id: 52
    title: "feat(models): add Dory looped nGPT LM with looped-training support"
    authors: "NVIDIA NeMo AutoModel"
    source: "GitHub PR #5032，2026-12-07 合并"
    url: "https://github.com/NVIDIA-NeMo/Automodel/pull/5032"
  - id: 53
    title: "TraceViT: Grounded Trace Supervision for Visual Abstract Reasoning"
    authors: "Binnan Liu, Yechi Ma, Tian Xie, Wei Hua"
    source: "arXiv:2607.29586v2，中间轨迹与任务参照"
    url: "https://arxiv.org/abs/2607.29586v2"
  - id: 54
    title: "Beyond Recursion Depth: Understanding and Learning Update Strength in Token-Routed Recursive Transformers"
    authors: "Yihao Fang, Boxing Chen"
    source: "arXiv:2612.32628v1，残差门控与更新强度"
    url: "https://arxiv.org/abs/2612.32628v1"
  - id: 55
    title: "Teaching Pretrained Language Models to Think Deeper with Retrofitted Recurrence"
    authors: "Sean McLeish, Ang Li, John Kirchenbauer et al."
    source: "arXiv:2511.07384v1，§4.2、图 3"
    url: "https://arxiv.org/abs/2511.07384v1"
  - id: 56
    title: "Folding Pretrained Tabular Foundation Models"
    authors: "Abdoul Majid Ousseini Thiombiano, Abdelhak Bentaleb"
    source: "arXiv:2612.42556v1，残差范数与概率校准"
    url: "https://arxiv.org/abs/2612.42556v1"
  - id: 57
    title: "Recurrent Looped Transformers: Pushing the Frontier in Decision Models and Scaling Reasoning in Latent Space"
    authors: "Sahibzada Allahyar"
    source: "Fastino Labs，2026-11-10"
    url: "https://fastino.ai/blog/recurrent-looped-transformers-glide"
  - id: 58
    title: "Closing the Loop: Practical Training Recipes for Looped Language Models"
    authors: "Andrei Marchenko, Viacheslav Bezrukov, Oleg Kashurin et al."
    source: "arXiv:2610.00673v3，§4.1，检查点转换"
    url: "https://arxiv.org/abs/2610.00673v3"
  - id: 59
    title: "Nanbeige4.2-3B：探索通用Agent小模型"
    authors: "Nanbeige 团队"
    source: "智源社区转载，2026-08-01，§2.1"
    url: "https://hub.baai.ac.cn/view/56807"
  - id: 60
    title: "ReDAPT: Recurrent Depth Adaptation for Large Reasoning Models"
    authors: "Yecheng Wu, Song Han, Han Cai"
    source: "arXiv:2612.44397v1，§3、表 1"
    url: "https://arxiv.org/abs/2612.44397v1"
  - id: 61
    title: "Post-Training Loops Work in Hybrid LLMs"
    authors: "Binghui Xie, Yangkai Wei, Peiran Dong et al."
    source: "arXiv:2612.35102v1，§2.2、§3.1"
    url: "https://arxiv.org/abs/2612.35102v1"
  - id: 62
    title: "There Is No Free Loop: When Does Looping a Trained Model Pay for Its Inference Compute?"
    authors: "Rhea Sanjay Sukthanker, Pashmina Cameron"
    source: "arXiv:2610.42030v1，等参数与等推理计算对照"
    url: "https://arxiv.org/abs/2610.42030v1"
  - id: 63
    title: "Looped DeepSeek-V4.1-Flash-1214: Beating Both Stock and Unlooped Same-Adapter T=1 Under a Uniform 64K Window"
    authors: "Jason Titus"
    source: "独立评测，2026-12-21，相同适配器对照"
    url: "https://blog.tiltastech.com/projects/looped-deepseek-v41-1214-recurrent-depth/"
  - id: 64
    title: "Can a small looped adapter make a model think less? Yes for Qwen 3.5/3.6, no for Qwen4 and others"
    authors: "Bojie Li"
    source: "独立评测，2026-12-05，同数据单轮对照"
    url: "https://01.me/en/2026/12/looped-adapter-qwen-think-less/"
  - id: 65
    title: "Do Looped Transformers Forget More? Weight Sharing and Catastrophic Forgetting in Continual Pretraining"
    authors: "Vincent Larkin"
    source: "预印本，DOI 10.5281/zenodo.24766447，表 4–5、§4.5"
    url: "https://vincentlarkin.com/papers/looped-forgetting.html"
  - id: 66
    title: "Recurrent Self-Improvement: Dynamic Cross-Loop On-Policy Distillation for Looped Language Models"
    authors: "Yi Wang, Rui Qian, Yu Li et al."
    source: "arXiv:2610.10623v2，终轮教师与动态刷新"
    url: "https://arxiv.org/abs/2610.10623v2"
  - id: 67
    title: "LoopDistill: Student-Aware Knowledge Distillation for Looped Language Models"
    authors: "Yucheng Zhang, Yuhang Zhou, Bo Peng et al."
    source: "arXiv:2612.12385v2，分深度监督与梯度对齐"
    url: "https://arxiv.org/abs/2612.12385v2"
  - id: 68
    title: "Beyond the Last Loop: Reinforcement Learning with a Teacher Extrapolated from the Model Itself"
    authors: "Linghua Zhang"
    source: "arXiv:2611.31939v1，§3，ELGO"
    url: "https://arxiv.org/abs/2611.31939v1"
  - id: 69
    title: "ScaleRLT: Exact Log-Probabilities and Fast Deferred Rollouts for Reinforcement Learning on Looped Transformers"
    authors: "Dezhen Lu, Zixiang Ni, Runguo Li"
    source: "arXiv:2610.34427v1，表 1、式 (1)"
    url: "https://arxiv.org/abs/2610.34427v1"
  - id: 70
    title: "Scaling Latent Reasoning via Looped Language Models"
    authors: "Rui-Jie Zhu, Zixuan Wang, Kai Hua et al."
    source: "arXiv:2510.25741v6，§3.2–3.4"
    url: "https://arxiv.org/abs/2510.25741v6"
  - id: 71
    title: "Mixture-of-Recursions: Learning Dynamic Recursive Depths for Adaptive Token-Level Computation"
    authors: "Sangmin Bae, Yujin Kim, Reza Bayat et al."
    source: "arXiv:2507.10524v3，§2.2、图 2"
    url: "https://arxiv.org/abs/2507.10524v3"
  - id: 72
    title: "LoopFormer: Elastic-Depth Looped Transformers for Latent Reasoning via Shortcut Modulation"
    authors: "Ahmadreza Jeddi, Marco Ciccone, Babak Taati"
    source: "arXiv:2602.11451v1，§3，时间和步长条件"
    url: "https://arxiv.org/abs/2602.11451v1"
  - id: 73
    title: "Fixed-Point Reasoners: Stable and Adaptive Deep Looped Transformers"
    authors: "Sajad Movahedi, Vera Milovanović, Shlomo Libo Feigin et al."
    source: "arXiv:2606.18206v2，不动点残差与停止准则"
    url: "https://arxiv.org/abs/2606.18206v2"
  - id: 74
    title: "LeapStep: Learning to Reduce Recurrent Computation in Looped Transformers"
    authors: "Xuanqi Zhang, Yushu Li, Jiaqi Liu, Xiaoxiao Li"
    source: "arXiv:2612.45988v1，§4，状态预测与退出时机"
    url: "https://arxiv.org/abs/2612.45988v1"
  - id: 75
    title: "Direct Mixture Optimization: Your Looped Language Model is Secretly a Finite Mixture Model"
    authors: "Ziqi Wei, Kexin Huang, Leheng Sheng et al."
    source: "arXiv:2612.14712v1，§3，式 (3)–(5)"
    url: "https://arxiv.org/abs/2612.14712v1"
  - id: 76
    title: "Question Selection and Answer Scoring Shape Revision Risk in Recurrent Language Models"
    authors: "Ruian Lei, Yazhou Ren, Zenglin Xu"
    source: "Applied Sciences 16(19), 9857, 2026"
    url: "https://www.mdpi.com/2076-3417/16/19/9857"
  - id: 77
    title: "Good Readers Can Be Poor Writers: KV Cache Reuse in Looped Language Models"
    authors: "Mengqi Li, Xiao Li"
    source: "arXiv:2612.41143v1，附录 D.9、表 D.12"
    url: "https://arxiv.org/abs/2612.41143v1"
  - id: 78
    title: "IQuest-Coder-V1 Technical Report"
    authors: "Jian Yang, Wei Zhang, Shawn Guo et al."
    source: "arXiv:2603.16733v1，§2.1，LoopCoder"
    url: "https://arxiv.org/abs/2603.16733v1"
  - id: 79
    title: "What if sharing memory could make AI smarter?"
    authors: "IBM Research"
    source: "2026-12-16，Looped Prediction Transformer"
    url: "https://research.ibm.com/blog/what-if-sharing-memory-could-make-ai-smarter"
  - id: 80
    title: "Memory-Efficient Looped Transformer: Decoupling Compute from Memory in Looped Language Models"
    authors: "Victor Conchello Vendrell, Arnau Padres Masdemont, Niccolò Grillo et al."
    source: "arXiv:2605.07721v3，图 2、跨轮缓存门控"
    url: "https://arxiv.org/abs/2605.07721v3"
  - id: 81
    title: "Looped Latent Attention: Cross-Loop KV Compression for Looped Transformers"
    authors: "James O’Neill, Fergal Reid"
    source: "arXiv:2607.15456v2，§3、表 5"
    url: "https://arxiv.org/abs/2607.15456v2"
  - id: 82
    title: "Read Once, Loop Many: Fast Long-Context Decoding for Looped Language Models"
    authors: "Zhixu Du, Yuhan Cheng, Hancheng Ye et al."
    source: "arXiv:2612.46794v1，分块读取与重加权"
    url: "https://arxiv.org/abs/2612.46794v1"
  - id: 83
    title: "DLA: Decomposed Latent Attention for Looped Language Models"
    authors: "Zhenhe Wu, Weihua He, Xinlai Kang et al."
    source: "arXiv:2612.02990v2，图 1，跨轮均值与差异编码"
    url: "https://arxiv.org/abs/2612.02990v2"
  - id: 84
    title: "Does Looping Really Reduce Chain-of-Thought Length in Reasoning LLMs?"
    authors: "Xiaoyang Chen, Zefeng He, Xinyu Zhang et al."
    source: "arXiv:2612.45939v1，表 1、图 3"
    url: "https://arxiv.org/abs/2612.45939v1"
  - id: 85
    title: "LoopExit: Prefill Early Exit with Cache Sharing for Looped Transformers"
    authors: "Jiayu Qin, Shipeng Bai, You Wu et al."
    source: "arXiv:2612.17080v2，预填充提前退出"
    url: "https://arxiv.org/abs/2612.17080v2"
  - id: 86
    title: "Parallel Loop Transformer for Efficient Test-Time Computation Scaling"
    authors: "Bohong Wu, Mengzhao Chen, Xiang Luo et al."
    source: "arXiv:2510.24824v1，跨轮并行与输入移位"
    url: "https://arxiv.org/abs/2510.24824v1"
  - id: 87
    title: "LoopSpec: Pipelined Self-Speculative Decoding for Looped Transformers"
    authors: "SangLyul Cho, Langqing Cui, Sehoon Kim et al."
    source: "arXiv:2609.17184v1，§4，流水式自投机解码"
    url: "https://arxiv.org/abs/2609.17184v1"
  - id: 88
    title: "Pipelining the Loop Lattice: Exact Block-Speculative Decoding for Looped Language Models"
    authors: "Runguo Li, Zixiang Ni"
    source: "arXiv:2612.33353v1，分块起草与最终确认"
    url: "https://arxiv.org/abs/2612.33353v1"
  - id: 89
    title: "Pipeline parallelism for looped transformers"
    authors: "Fireworks AI"
    source: "2026-12-02，Ping-pong 与 Hetero"
    url: "https://fireworks.ai/research/pipeline-parallelism-for-looped-transformers"
  - id: 90
    title: "What Sets the Serving Speed of Looped Language Models? Measurements and Optimizations Graded by Exactness"
    authors: "Dezhen Lu, Runguo Li, Zixiang Ni et al."
    source: "arXiv:2611.05150v3，服务性能与数值一致性"
    url: "https://arxiv.org/abs/2611.05150v3"
  - id: 91
    title: "Hierarchical Reasoning Model"
    authors: "Guan Wang, Jin Li, Yuhao Sun et al."
    source: "arXiv:2506.21734v4，§2，层级循环"
    url: "https://arxiv.org/abs/2506.21734v4"
  - id: 92
    title: "Less is More: Recursive Reasoning with Tiny Networks"
    authors: "Alexia Jolicoeur-Martineau"
    source: "arXiv:2510.04871v1，递归算法的伪代码"
    url: "https://arxiv.org/abs/2510.04871v1"
  - id: 93
    title: "How Should We Loop a Video Diffusion Transformer?"
    authors: "Haomin Zuo, Qiyang Zhou, Li Shen"
    source: "arXiv:2612.32796v1，图 1、调用顺序对照"
    url: "https://arxiv.org/abs/2612.32796v1"
  - id: 94
    title: "【技术博客】从更大参数到更深计算：Looped MMDiT 的图像生成 Scaling 探索"
    authors: "商汤科技"
    source: "技术博客，2026-09-08"
    url: "https://www.sensetime.com/cn/news/looped-mm-di-t-scaling"
  - id: 95
    title: "Loop2Vec: Depth-Recurrent LLMs as Reasoning Retrievers"
    authors: "Jakob Sturm, Altin Azizi, Andre Luckow, Georg Groh"
    source: "arXiv:2612.07682v1，对比训练与轨迹蒸馏"
    url: "https://arxiv.org/abs/2612.07682v1"
  - id: 96
    title: "GameLoop: Recurrent Decision Model for Real-Time Visual Game Control"
    authors: "Jiacheng Sui, Zhongxu Sun, Zhicheng Liu et al."
    source: "arXiv:2612.44595v1，动作分组与跨轮修正"
    url: "https://arxiv.org/abs/2612.44595v1"
  - id: 97
    title: "LoopDrive: Compact End-to-End Autonomous Driving with Selectively Looped Transformers"
    authors: "Haodi Weng, Bohan Li, Tong Zhao et al."
    source: "arXiv:2612.06316v1，分模块的循环对照"
    url: "https://arxiv.org/abs/2612.06316v1"
  - id: 98
    title: "Safe at One Loop, Risky at Another: Aligning Safety Across Recurrent Depths in Looped Language Models"
    authors: "Yi Wang, Xiuyuan Qi, Dongqi Han et al."
    source: "arXiv:2610.10625v2，不同深度下的一致性"
    url: "https://arxiv.org/abs/2610.10625v2"
---

整理 [Awesome-Loop](https://github.com/JiwenJ/Awesome-Loop) 时，我注意到 LoopTitan 的表 1 和附录 D.2 里，有两组数字放在一起读很有意思{{< cite 1 >}}。

拿一个训练好的两轮混合专家模型（MoE），跑完第一轮就跳到末尾的三层和输出头。在用 Muon 训练的版本上，测试损失上升了 **120.9 mBPB**。看起来第二轮非常重要。

再看同一篇论文的表 1。作者重新训练了一个同样深、但中间各层都有独立权重的模型。按相近的参数、计算量和 KV 缓存预算来比，循环模型的测试损失反而高了 **0.6 mBPB**，差距在两倍标准误以内。这里 1 mBPB 等于每字节 0.001 比特，损失越低越好。

这两件事可以同时成立。一个按两轮训练的模型，已经把一部分工作留到了第二轮。如果从训练第一天就给模型同样多的计算机会，**第二轮非得和第一轮共用一组权重吗？**

再追问一步，两轮确实共用权重时，第二轮是在接着第一轮的结果往下算，还是重新读了一遍题，把原来的答案说得更有把握了？

读这些论文时，我会先分清两种计算。第一种是**修正**，例如先写出一个解，再去改其中不满足约束的部分。第二种是**组合**，例如先找出一个城市，再拿这个城市去查国家。前者每轮都可以交一份完整答案，后者在半路交出来的「城市」恰好是下一步需要的输入。这个区别会一直影响到损失函数和退出策略{{< cite 2 >}}。

这篇文章比较长，可以带着一个问题往下读。

- **第二轮接着算了什么？** 先看[怎样替换中间答案](#第二轮有没有用上第一轮的答案)，再看[前向里的梯度下降](#loop-inner)。
- **已有模型怎么训练？** 从[共享梯度](#训练时梯度怎样穿过两轮)读到[续训的学习率和数据配比](#loop-replay)，以及[奖励应该给哪一轮](#loop-rl)。
- **部署时能省多少？** 先算[逐轮 KV 的大小](#权重共享了kv-呢)，再看[首 token 延迟和解码速度](#loop-serving)。

想查某个模型或某篇论文，可以直接用文末的 [Awesome-Loop 阅读地图](#loop-reading)。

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

Universal Transformer 很早就把这种区别画清楚了。同一轮内，多个位置可以并行更新。沿着深度方向，下一轮要等上一轮的状态算完{{< cite 3 >}}。共享省下了存储权重的空间，这段串行依赖仍然存在。

### 沿着深度循环，还是沿着序列继续

画计算图时，可以把横轴当作序列位置 $t$，纵轴当作内部轮次 $r$。普通的深度循环把同一列的 $h_{t,r}$ 送往 $h_{t,r+1}$。过程中可以读取此前位置的上下文，但不会仅仅因为多跑一轮就多出一个序列位置。

这也能区分几个经常放在一起的工作。ALBERT 的默认配置跨层共享参数，关心的是在给定编码深度下少存多少权重{{< cite 4 >}}。Coconut 把上一步的最终隐状态直接当作下一个位置的输入嵌入，省掉了选词这一步，但仍然向序列末尾增加了位置{{< cite 5 >}}。Recurloop 同时走两条路径，用两路表示分开保留当前 token 的信息和前一位置传来的历史{{< cite 6 >}}。

区别落到推理上就很具体。假设模型还要再算四步，沿序列增加四个位置，以后的 token 就可能多读四个位置。沿深度多跑四轮，序列长度不变，但同一个位置可能多写四组键值。两条路径都没有输出可见文字，缓存成本却会落在不同的维度上。

### 从物理层数到执行深度

假设前段、中段、后段分别有 $a,b,c$ 层，中段权重完全共享。把第一次执行也算一轮，就有

$$
L_{\rm stored}=a+b+c,\qquad
L_{\rm exec}=a+Rb+c.
$$

拿 Inkling 2 Mini 来看。前六层负责把输入变成中间表示，中间十二层跑三轮，最后六层读出结果。它有 24 层权重，每个 token 却要经历 48 次层计算。模型卡给出的单轮激活参数量约为 3.4B，额外两轮各增加约 1.0B 的参数调用量。把模型称作 3.4B active 或 5.4B active，差别就在这里{{< cite 7 8 >}}。

{{< loop_figure "depth" >}}

图中的四个模型都能画成前、中、后三段，但每轮能读到的信息、能改动的状态各有不同。

**Huginn** 用两层前段得到输入表示 $e$，从随机状态出发，把 $e$ 和上一轮状态一起交给四层共享块，最后用两层后段读出结果。以 32 轮为例，执行深度是 $2+4\times32+2=132$。前段的结果每一轮都在，模型不用靠几十轮传递才能重新看到题目{{< cite 9 >}}。

**Inkling 2 Mini** 让每轮都从前段结果出发，后两轮额外读取上一轮两个中间块的输出。作者把这部分信息称为 message。门控初始时关闭这条通路。若各轮其余输入相同、计算确定，重复执行就会给出同样的结果。打开门以后，后面的轮次才有机会利用前一轮留下的区别{{< cite 7 >}}。

Goodfire 进一步把 Inkling 的读入拆开，观察到后面轮次在读取跨轮消息时偏向第三块的输出，第三块尤其常读到自己上一轮的结果{{< cite 10 >}}。这条通路还可以分训练阶段看。Thinking Machines 公开的 Mini Base 是助手后训练之前的检查点，Neuronpedia 则按展开后的 48 个位置展示神经元和注意力头{{< cite 11 12 >}}。即使指向同一份权重，「第 12 次层调用」与「第 36 次层调用」仍然对应不同的输入和激活。

**GLM-5.4** 把已经预训练好的底座通过续训改成循环模型，28 层 MoE 核心执行两遍。第二遍还是同一套路由器和专家权重，但路由器读到的向量已经改变，选中的专家也可能变。SGLang 在实现里把 78 层权重展开成 106 个执行位置，分别管理每次调用的状态。Miles 在训练时也按轮次分别重放专家路由{{< cite 13 14 >}}。这里的重放是还原某一轮实际选过的专家。另一种选择才是把第一轮的路由直接用于后续轮次。Elastic Latent Recurrence 在所测的 MoE 配置里采用后一种做法，报告混合深度训练的更新耗时下降 11.7%{{< cite 15 >}}。

**Dory2.0** 把更新幅度也交给了模型。记这一轮共享块给出的候选状态为 $u_r$，则

$$
h_r=h_{r-1}+\beta_r\odot(u_r-h_{r-1}).
$$

$\beta_r$ 可以随 token 和通道变化。系数接近零时保留旧状态，接近一时采用新状态。更新门作用于已经算出的候选状态，所以小步更新本身不会省掉这一轮的前向计算{{< cite 16 >}}。

### 重复很多轮，残差会不会越积越大

设第一轮写下一个方向 $v$，以后每轮都写相同的 $v$，累加 $R$ 轮后这部分就是 $Rv$。如果各轮写入的向量等长且两两正交，合向量的范数则只有 $\sqrt{R}\,\|v\|$。这两个极端说明，跨轮连接既要让信息留下来，又要管住同一方向的反复累加。

OmegaLoop 把层内熟悉的残差旁路一直延伸到整轮之外。它只把归一化后的状态交给共享块，原状态沿着旁路直接传递{{< cite 17 >}}。

$$
h_{r+1}=h_r+F_\theta\bigl(N(h_r)\bigr).
$$

这样，上一轮写入的信息有一条不必重新经过整个共享块的通路。HelixLoop 做了不同的选择，它在每轮出口加一个轻量模块，根据本轮的增量和之前几轮的轨迹，重新调节已经写下的块并修正末块。前者强调保留，后者还允许修改旧记录{{< cite 18 >}}。

DeltaLoop 直接管到每个注意力头往残差里写什么。设上一轮和这一轮准备写入的向量分别是 $a,b$。当 $a\ne0$ 时，$b$ 沿 $a$ 的分量是 $\langle b,a\rangle a/\|a\|^2$。如果两次写入几乎平行，减去一部分这样的分量，就能减少重复累加。DeltaLoop 在输出投影之前先归一化，再让各个头学习要削弱多少重合分量，最后用有界门调节写入幅度{{< cite 19 >}}。模型可以分别决定下一轮去读哪一层、这一轮又要往残差里写多少。

Parcae 从另一端看这个问题。把携带旧状态的线性项、重新注入的输入和其余非线性项分开写{{< cite 20 >}}。

$$
h_{r+1}=\bar A h_r+\bar B e+\mathcal R(h_r,e).
$$

暂时略去 $\mathcal R$，固定输入 $e$，两条初始轨迹的差在 $r$ 轮后变成 $\bar A^r\delta h_0$。Parcae 从负对角矩阵出发，按正步长离散化，使 $\bar A$ 的对角元落在 0 和 1 之间。这直接控制了线性部分。放回非线性项，传播扰动的矩阵还含有 $\partial_h\mathcal R$，所以单靠这一条不能证明整个网络一定收敛。

**看起来不变，还要问在哪个位置看。** 假设共享块只有 $A,B$ 两层，轮末状态满足 $B(A(h^*))=h^*$，中间仍可能一直经过另一个状态 $A(h^*)\neq h^*$。按层记录会看到两个状态交替，按轮记录却已经稳定。Blayney 等人用逐层轨迹分析了这种现象，在所测的不同模型上也观察到持续漂移{{< cite 21 >}}。

<details class="technical-note">
<summary>不动点、有限轮展开和隐式求导有什么关系？</summary>

固定输入，把一轮写成 $F_\theta(h)$。如果 $F$ 是收缩映射，常数为 $0\le q\lt1$，对相邻两轮的差使用等比求和便得到

$$
\|h_r-h^*\|\le\frac{q}{1-q}\|h_r-h_{r-1}\|.
$$

例如 $q=0.99$ 时，右侧系数是 99。即便假设成立，最后一步只移动了 0.01，误差上界仍然是 0.99。对于显式依赖轮次的模块，连「反复使用同一个映射」这个前提都要先检查。更重要的是，收敛描述的是状态，收敛到的答案也可能是错的。

Deep Equilibrium Models 直接求解 $h^*=F_\theta(h^*)$。若在解附近可微，且 $I-J$ 可逆，其中 $J=\partial_h F_\theta(h^*)$，则隐式求导给出{{< cite 22 >}}

$$
\frac{\partial h^*}{\partial\theta}
=(I-J)^{-1}\partial_\theta F_\theta(h^*).
$$

若 $J$ 的谱半径小于 1，逆矩阵可展开成 $I+J+J^2+\cdots$。这解释了在不动点附近为什么可以讨论截断级数。实际有限轮展开中，每次调用对应的雅可比都可能不同，把它们全换成同一个 $J$ 需要额外近似。
</details>

同一个架构名也可能藏着不同的通信方式。SenseNova-Loop-9B 把 32 层中的中间 24 层各执行两遍，共 56 次层计算。共享段内部还有两路 mHC 残差流。并行保留几份表示、共享层跑几次、mHC 内部做几次归一化，分别决定状态宽度、串行深度和混合矩阵的构造，三者不能相乘当成模型深度{{< cite 23 >}}。

### 共享哪一部分，按什么顺序执行

即便只有两层 $A,B$，各用两次也至少有两种排法。按执行先后写出来，整段循环是 $A,B,A,B$，逐层重复是 $A,A,B,B$。两种排法都存两层、都算四次。但在第一种排法里，$A$ 第二次能读到 $B$ 的输出，第二种排法里不行。

可以取 $A(x)=x+1$、$B(x)=2x$，从零出发手算。

| 排法 | 第一次 | 第二次 | 第三次 | 第四次 |
| --- | ---: | ---: | ---: | ---: |
| $A,B,A,B$ | 1 | 2 | 3 | 6 |
| $A,A,B,B$ | 1 | 2 | 4 | 4 |

这个例子只说明顺序会改变函数。实际模型中，MiMiMo 团队也做了这个对照。他们从一个约 700B 的 MoE 出发，把其中 22 层执行两次。在 67B tokens 的同一微调进度上，逐层重复和整段循环相对原模型的验证损失分别降低 0.027 和 0.053。逐层重复实验到这里便停止了{{< cite 24 >}}。

更有意思的做法是只共享专家。在这 22 层里，专家占了约 98% 的参数。保留一套专家，给两轮各自的注意力、路由器和归一化参数，就能让每一轮独立决定去哪里读、找哪个专家。代价是多少？看论文里完成 87B tokens 智能体轨迹微调的几组结果{{< cite 24 >}}。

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

Le 等人的综述把架构、训练和推理三个阶段放在同一套评价框架下{{< cite 25 >}}。同一个检查点从一轮改到两轮，适合回答「现在多付一次计算值不值」。如果要据此决定下一代模型该不该共享权重，就得看后两种对照。

### 执行深度相同，容量等价吗

Schwethelm 等人固定执行深度，把共享段的轮数取为 1、2、4、8。用 $N_{\rm once}$ 表示只执行一次的参数量，$N_{\rm rec}$ 表示共享段存储的参数量。他们用下面的等效参数量去拟合验证损失{{< cite 26 >}}。

$$
N_{\rm eff}=N_{\rm once}+R^\varphi N_{\rm rec}.
$$

如果 $\varphi=1$，共享块跑四遍，在这条拟合曲线里就值四份独立参数。若 $\varphi=0$，多跑三遍也没有增加等效容量。论文的基础配置得到 $\varphi=0.46$，因此 $4^{0.46}\approx1.89$。只看共享段，**存一份，算四次，按验证损失折算约值 1.89 份**。

这里的「等效」只针对拟合的验证损失。作者在附录 G.5 中举例，四轮的 410M 模型，验证损失相当于约 580M 的非循环模型，训练计算量则接近 1B 的非循环模型。换用截断反传或跨轮 Hyper-Connections，拟合指数又分别变成 0.38 和 0.65。拿一个指数去估算任意架构的能力，会漏掉跨轮连接和训练方式的影响。

另一个常见口径是「等训练成本」。Loopie 在同样硬件、相同 token 总量和更新次数下，按实测的整步耗时选结构。不同模型可以采用不同的单卡微批量，再调整梯度累积次数。作者明确说明，循环模型每个 token 的理论 FLOPs 更高，但更好地利用了硬件{{< cite 27 >}}。所以读到 compute-matched，最好先找单位。这里的「秒」和前面的「浮点运算次数」会给出不同的最优点。

### 为什么 SMELT 和 LoopTitan 可以同时成立

SMELT 把中间一半层执行两轮，同时调整网络形状，尽量匹配每 token FLOPs、非嵌入参数量和 KV 缓存。作者在四个规模上分别拟合循环与普通 MoE 的损失曲线。按拟合的计算最优前沿，在论文讨论的预算和稀疏度范围内，达到相同损失预计能省下 6.8% 到 18.0% 的训练 FLOPs{{< cite 28 >}}。这是整套配方的收益。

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

Saunshi 等人在定理 5.4 中给出了一个构造。给定输入长度和 $m$ 步思维链，可以额外提供 $m$ 个占位位置，增加少量层、注意力头和表示维度，用 $m$ 轮循环模拟原模型的输出{{< cite 29 >}}。这个结果说明这种计算可以在网络内部实现。要知道预训练实际学到了什么，还要看隐藏状态之间如何传递信息。

最直接的观察是给每一轮都接上读出头。Zhu 等人让不同模型各自回答 48 道 GSM8K 题，再沿解答的每个 token 检查逐轮预测。作者把首选 token 不变、概率升高且分布熵降低的情况称为「细化」。在后续轮次中，细化占 42% 到 68%，首选 token 发生变化的占 3% 到 22%{{< cite 30 >}}。这是多个模型和轮次的取值范围，剩下的位置不满足这两种判据。

这个统计本身有两面。第一名没变，隐藏状态仍可能写入后面生成要用的信息。第一名变了，也可能只是换了一个近义词。要判断「里昂」到底有没有发挥作用，可以进一步看**换掉第一轮结果后，第二轮会跟着什么走**。

Chandradevan 和 Ghosh 在 Ouro 上先挑出这样的题目，两条单独的事实模型都能答对，合在一起问则未必。然后把第二个关系相同、中间实体和最终答案都不同的题目配成 A、B 两道。把 B 的部分隐藏状态移到 A，再让余下轮次正常运行。以两种规模的四轮模型为例，作者在相同的等长问题对上比较了两种替换{{< cite 31 >}}。

| 在轮次边界替换的内容 | 最终首选变成 B 的答案 |
| --- | ---: |
| 只换最后一个位置的状态 | 至多 1.8% |
| 换前缀各位置的状态，保留最后一个位置 | 40%–49% |

对应上面的例子，若只把最后一个位置从小林那题换成小周那题，模型很少改答「日本」。换掉题目其余位置的表示，答案反而经常跟着变。论文中的真实样本是 TwoHopFact 的 114 对和 140 对题目。这说明在这组问题和干预位置上，后续计算强烈依赖前缀。它也提醒我们，**只探测最后一个位置，很容易把「没从这里传」误读成「没有跨轮传递」。**

Lu 等人用 Logit Lens 和 Coda Lens 去读 Huginn 的算术中间结果。前者直接把中间表示投向词表，后者让表示经过训练好的后段再读出。换一个读出位置或读法，中间数字的可见性就会变化{{< cite 32 >}}。读出头没找到某个答案、模型没算出这个答案、模型算出来却没把它交给后一步，分别需要不同的证据。

还有一种问法，若把当前层的激活沿某个方向轻微推动，最终输出会往哪里变？Jacobian Lens 通过后续网络对该层的导数，估计不同方向对最终表示的影响{{< cite 33 >}}。在同一个状态上，投向词表能读出什么，是一个问题。沿那个方向扰动以后，后续网络会不会改变输出，则是另一个问题。小扰动给出局部线索，跨样本替换还能进一步检验传递的内容。

### 一个更强的检验，换掉接收答案的表

回到小林和小周。假设直接把小周那题的状态搬过来，模型答了「日本」。这依然有歧义，传过来的可能是中间结果「大阪」，也可能是已经算好的最终答案「日本」。

现在把第二张表改成一份临时编号表。接收方的表里，里昂对应 4，大阪对应 7。提供状态的那道题上，大阪对应 9。替换状态后，三种答案就能区分三条路径。

| 读出的数 | 一种可能的计算路径 |
| --- | --- |
| 4 | 仍沿用接收方原来的城市 |
| 9 | 直接复制了提供方的最终答案 |
| 7 | 取到提供方的城市，再用接收方的表查了一次 |

这个城市例子是为了说明干预逻辑。Jiang 等人把类似的设计用在了算术和查表的交替任务中{{< cite 34 >}}。他们区分了三个条件。运算所需的网络部件要在共享段里，第一次运算要足够早地发生，写出的状态还要能被下一轮读懂。

在 Nanbeige4.2-3B 的一个 60 题诊断中，给第一轮注入一个从校准样本估计的方向后，第一轮可直接读对的算术结果从 6 道增至 42 道。**多读出了 36 个正确的中间答案，后面的查表却仍然只对了 9 道。**

同一篇论文另用经过可变轮次续训的 Base v2，冻结主干，在轮与轮之间训练一个共享的低秩映射 Relay。对于「算术、查表、再算术、再查表」的四步任务，准确率从 10.0% 升到 80.8%。在 120 对题目的替换检验里，只移植第三轮结束时答案位置的向量，得到「提供方的中间值在接收方表中对应的答案」的比例从 1.7% 升到 68.3%，直接复制提供方最终答案的比例为 2.5%{{< cite 34 >}}。

这才是上面那个「7」所代表的证据。还要注意，四步任务属于 Relay 见过的训练长度。把链条延到五步、六步，准确率分别降到 34.2% 和 20.8%。学会在一个边界传递结果，距离把同一套算法稳定地执行任意多次，还有很长一段路。

另一项图游走研究也观察到，同一个共享块有时前进一个节点，有时前进两个，有时停在已经找到的目标上。只修改进入共享块的状态，就能改变下一次转移，替换注意力模式还能恢复一部分这种效果{{< cite 35 >}}。从函数的角度看，这很自然。参数 $\theta$ 一样，输入 $h_{r-1}$ 不一样，激活的通路也会不同。

如果第一轮留下的状态本来就要给相同的模块读，能不能让另一个模型实例接着算？Chen 在 Thinking is Talking 中把前一个实例的中间状态交给后一个实例，比较不同轮次能否衔接{{< cite 36 >}}。这种接力检验的是双方能否使用同一种内部表示。上面的换表检验还多问了一步，接力时传过去的到底是哪一项内容？

### 学会两跳以后，为什么第三跳还会失败

假设有一串操作 $A\to B\to C$。第一轮把 $A$ 算对时，$C$ 的输入还没到。共享层却已经更新了 $C$ 所在位置。到第三轮，模型既要能读懂 $B$ 的结果，也要记得这个位置原本应该执行什么操作。

Fan 等人从复制、奇偶性和二进制加法出发，研究哪些任务可以拆成同一条局部规则的重复执行。以进位为例，更长的输入可能只是需要把进位向更远的位传播。让循环次数随长度增加，才给了局部规则走完这段路的机会{{< cite 37 >}}。

Wang 等人把问题再推进了一步。除了对齐已经执行的步骤，他们用 Waiting-State Consistency 约束还没轮到的操作，让它们在等待时保持可用。论文在特定合成任务上观察到远超训练链长的外推{{< cite 38 >}}。这个结果提醒我们，状态传递有两个方向。当前步骤需要把答案写出来，未来步骤需要在等待时保留自己的指令。

因此，判断模型有没有学会可重复的算法，最好把**题目需要的步数**和**允许模型执行的轮数**分开读。固定题目、多给几轮，能看出继续计算会改善还是破坏现有答案。把题目也变长，才能检查同一套规则能不能接着用。Xu 和 Sato 的形式分析还区分了位置间可并行的隐状态计算与随机生成中间 token 所带来的采样能力。它们在不同任务上各有用处，不能用一个固定比例换算「一轮相当于几个思维链 token」{{< cite 39 >}}。

### 参数不动，前向里也能做梯度下降吗 {#loop-inner}

假设提示里给了几组输入和输出，模型要从中找出一个线性关系。把示例排成矩阵 $X$ 和向量 $y$，让隐藏状态携带一份临时的系数估计 $w_r$。每轮都读同一批示例，修正一次系数。以最小化平方误差为例，

$$
\begin{aligned}
f(w)&=\tfrac12\|Xw-y\|^2,\\
w_{r+1}&=w_r-\gamma X^\top(Xw_r-y).
\end{aligned}
$$

取一个标量例子，$X=1$、$y=6$、$\gamma=1/2$。从 $w_0=0$ 出发，三轮依次得到 $3,4.5,5.25$。每一轮做的事都是把剩下的误差减半。**共享的是怎么算这一步，变化的是对这道题的估计。** 换一道题，估计可以从头开始。

Chen 等人给出了线性循环 Transformer 在特定向量生成任务中实现多步梯度下降的构造，误差界还依赖 $X^\top X$ 的条件数{{< cite 40 >}}。上面的标量算例只解释迭代方式。真实语言模型会不会也这样做，不能靠这个构造来判断。Kapl 等人发现，在他们比较的语言模型中，移除擅长根据前文重复模式做预测的注意力头，循环模型的少样本表现受影响更大{{< cite 41 >}}。这支持模型在利用上下文，离识别出内部执行的具体算法还有距离。

这个思路还可以反过来用。OperLoop 先指定局部目标和更新规则，再据此设计隐藏状态的转移，引入自适应步长和显式衰减{{< cite 42 >}}。这种步长决定当前题目的状态一轮改多少。下一节讨论的学习率则决定训练后模型参数 $\theta$ 改多少。两者分别作用在一次推理内部和多次参数更新之间。

## 训练时，梯度怎样穿过两轮

### 一份权重，两次贡献

先考虑最简单的两轮网络，只有一个最终损失。设初始状态 $h_0$ 与共享权重无关，把两次调用的权重暂时写成数值相同的两个变量，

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

LoopTitan 附录 D.2 报告第二轮的残差更新范数是第一轮的 1.76 到 2.61 倍{{< cite 1 >}}。这个数字说的是上面第一种量。要判断第二轮是否主导参数更新，可以直接看项目公开的[分轮梯度原表](https://github.com/datamllab/LoopTitan/issues/211#issuecomment-6847548706){{< cite 43 >}}。

下表取 M3-Muon 这组配置。中间两列是各部件的 $\|G_2\|_F/\|G_1\|_F$，最后一列是专家两份梯度的余弦。每个检查点使用 64 条长度为 4,096 的验证序列，按部件合并各层的权重梯度来统计。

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

这也和[μP 笔记里的共享权重问题](/blog/posts/mup/#mup-loop)有关。Loop-μP 在宽度不变时，把独立层数倍率记作 $m_L$、轮数倍率记作 $m_R$。注意力和前馈残差分支的倍率是 $m_L^{-1/2}m_R^{-1}$，隐藏矩阵的 AdamW 学习率倍率是 $m_L^{-1/2}$。固定独立层数增加轮次，作者缩小的是每次写入残差流的幅度，学习率没有再除以轮数{{< cite 44 >}}。这套迁移规则有自己的参数化和训练条件，换成固定半径的 [MuonH](/blog/posts/hyperball/)，还需要看矩阵实际转过的角度。

### 两份梯度相加时，丢掉了什么

看一个坐标就够了。两轮贡献为 $(1,1)$ 和 $(5,-3)$ 时，总梯度都是 2。只把总梯度交给 Adam，二阶矩本步看到的都是 $2^2=4$。但第二种情况有两个幅度很大、方向相反的信号。

LoopAda 保留两轮之和作为一阶信号，构造二阶统计时先分别平方。对 $R$ 次调用，把每一项都理解成逐坐标运算，令 $G=\sum_r G_r$，就有{{< cite 45 >}}

$$
\begin{aligned}
Q&=R\sum_{r=1}^R G_r^{\odot 2}\\
 &=G^{\odot 2}
 +R\sum_{r=1}^R (G_r-G/R)^{\odot 2}.
\end{aligned}
$$

前面的两个例子得到的 $Q$ 分别是 4 和 68。这个差恰好记录了各轮的分歧。若每轮贡献相同，新增的一项为零。完整算法还做方向范数匹配，并用当前小批次的损失选步长。文中的风险比较有回归模型等前提，不能据此认定在语言模型上换掉 AdamW 就会更好。

Muon 还有一道不同的问题。记矩阵正交化操作为 $\mathcal P$，即便暂时略去动量，通常也有

$$
\mathcal P(G_1+G_2)\ne\mathcal P(G_1)+\mathcal P(G_2).
$$

可以先看两份梯度各自有多大、夹角如何，再看合并后的更新与单轮方向各有多接近。Feiyang Liu 的 Stage 0 方案还提出用各轮输出激活梯度的 RMS 调节写给权重的贡献。前面的标量例子已经说明，激活梯度相差两倍时，权重梯度也可能完全相同。该文给出的是预注册方案，不能把它列作已经验证的训练收益{{< cite 46 >}}。

<details class="technical-note">
<summary>为什么约束共享块的稳定性，会影响优化器怎样处理矩阵？</summary>

把输入 $e$ 作为锚点，一种反复注入输入的写法是

$$
z_{r+1}=\alpha_r e+(1-\alpha_r)T_\theta(z_r).
$$

这叫 Halpern 迭代。假设 $0\le\alpha_r\le1$ 且 $T_\theta$ 非扩张，同一个输入、相同参数下，两条轨迹的距离满足

$$
\|z_{r+1}-z'_{r+1}\|\le(1-\alpha_r)\|z_r-z'_r\|.
$$

它给出了旧状态的影响如何衰减。Pethick 在算子非扩张、注入系数按特定日程衰减等条件下，给出了反传窗口随总深度按多对数增长的结果，并把对映射放大率的要求继续推到具体矩阵上{{< cite 47 >}}。

在 SwiGLU 里，门分支和数值分支逐元素相乘。一个分支某个坐标特别大，另一个分支这个坐标上的小扰动就可能被放大。因此除了整块矩阵的谱范数，还会出现最大行范数。Sparrow 对扩维的两块 SwiGLU 输入矩阵先逐行处理，再做谱范数方向变换和行裁剪。这个推导依赖映射满足文中的约束。普通预训练检查点的共享块不会自动满足它们。
</details>

再看参数化怎样影响跨任务比较。Loo-P 在注意力和前馈层之间、不同轮次之间分配残差，并把独立深度方向的缩放从 $m_L^{-1/2}$ 改成 $m_L^{-1}$，保留 $m_R^{-1}$ 的轮数倍率。它在语言预训练里缩小了与独立层的差距，但没有完全追平。在三维重建中，按相同编码器计算量比较，作者用少 34.6% 的参数得到了更高的位姿精度和新视角 PSNR{{< cite 48 >}}。超参数容易迁移、某个任务上共享更省参数、所有任务上共享更省计算，这三个判断不能互相替代。

### 向前算几轮，向后传几轮

记前向执行 $R$ 轮，反向只保留最后 $K$ 轮，$1\le K\le R$。若每轮前向成本为 $F$、反向成本为 $B$，共享段的训练成本近似为

$$
C_{\rm core}(R,K)=RF+KB.
$$

用常见的粗略估计 $B\approx2F$，向前算四轮、向后传一轮，和向前算两轮、向后完整传两轮，都是约 $6F$。两者用同一份参数，读相同数量的 token，但后者每次调用都收到直接的权重梯度。这个等式忽略了重计算、通信和首尾段成本，实际耗时还得看实现。

Huginn 的主配置会抽取不同的前向轮数，最多反传八轮。它每轮都把前段表示 $e$ 注入共享块。因此，即便早期状态的梯度链被截断，后几轮仍然有直接连回前段的路径{{< cite 9 >}}。只写「截断到八轮」还不能还原完整的计算图。

少反传两轮，丢掉的是哪部分梯度？给定同一个前向过程和最终损失，设完整反传的梯度为 $g$，只保留最后 $K$ 轮的梯度为 $g_K$。Shalev Merin 用 $\|g-g_K\|/\|g\|$ 衡量截掉部分的相对大小，按序列计算再取中位数{{< cite 49 >}}。这个比值可以超过 1。例如两个方向相反的贡献是 $3$ 和 $-2$，总和是 $1$，只保留后者，差的绝对值就是 $3$。它刻画的是梯度误差，不能直接读成损失上升的百分比。

读截断反传的论文，我会先找出作者允许调整哪些变量。

**前向轮数也能减。** Xiong 等人联合改变模型大小、训练 token 数和前后向轮数。他们在近 600 次训练上拟合的规律偏向减少前向轮数，把保留的每轮都完整反传。相同计算量的直接对照也支持这一取舍{{< cite 50 >}}。

**前向轮数分布已经定了，节省时间可以多做更新。** Shen 和 Li 的 144M 模型提供了另一种比较。下表取自论文表 1，三组使用相同的三个种子，测试时都跑 16 轮，测试 NLL 越低越好{{< cite 51 >}}。

| 反传窗口 | 更新次数 | 相对耗时 | 测试 NLL |
| --- | ---: | ---: | ---: |
| 4 轮 | 4,096 | 0.8208 | 3.2937 |
| 8 轮 | 4,096 | 1.0000 | 3.2700 |
| 4 轮，用省下的时间多训练 | 4,986 | 1.0015 | 3.2523 |

前两行读了相同的训练数据，八轮反传学得更好。对比后两行，四轮反传多做了 890 次更新，完整训练日程也随之拉长，在这档预算下反而领先。把预算扩大到四倍，这个优势在四个配对种子上都缩小了，最终谁领先则因种子而异。

读训练代码时还有一个很实用的检查。NVIDIA NeMo 为 Dory 1.0 加入的实现中，前向的轮数日程、截断深度、激活检查点分组和每次更新后的权重归一化分别控制{{< cite 52 >}}。保存更少的中间激活、在反向时重新计算，原则上仍可得到原梯度。截断反传直接去掉了一部分梯度路径。两个开关都能降低显存占用，但不能用同一个「反传了几轮」来描述。这里说的是公开实现接口，不能据此反推 Dory2.0 的完整预训练配置。

### 每轮都对最终答案算损失吗

如果第一轮应该得到「大阪」，最后一轮才需要回答「日本」，把「日本」当成每一轮的唯一标签，就会同时要求第一轮完成两件事。模型完全可能把大阪藏在别的方向上，同时让读出头报出日本。这样做能否保留组合能力，要看状态容量和训练信号。

可以把三种监督放在一起比较。

| 训练方式 | 一条样本在哪些地方收损失 | 浅层在学什么 |
| --- | --- | --- |
| 只监督最后一轮 | 最深出口 | 写出后续轮次可用的状态 |
| 每批分配多种深度 | 每条样本只在分配到的出口读一次 | 不同深度都能独立预测 |
| 监督中间轨迹 | 在执行过程中匹配可用的中间目标 | 按顺序完成一串变换 |

第二行可以看 OmegaLoop。一个 batch 里不同序列分配到不同深度，每条序列只计算一次出口损失，再穿过该序列实际执行的全部轮次反传{{< cite 17 >}}。第三行可以看 TraceViT，它把网格变换拆成有先后关系的中间状态，允许几个循环对应同一步变换。作者在 ARC-AGI-1 的消融中发现，轨迹监督与任务参照和对象表示结合时才带来收益{{< cite 53 >}}。

这三种方式也可以从训练目的理解。若要把半成品直接交给用户，浅层就需要独立给出可用预测。若浅层只是后续计算的输入，提前要求它交卷，有可能破坏它原本该保留的内容。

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

还有一个容易混在一起的变量。路由器决定某个 token **能不能进入下一轮**，更新门决定进了这一轮以后**改多少**。Fang 和 Chen 在按 token 路由的 MoR 上保留首轮，对后续轮次引入从恒等映射起步的残差门，分别比较了每轮共用一个系数和每层各有系数的设计{{< cite 54 >}}。即使平均执行深度相同，实际写入的状态变化也可能差很多。

真正的训练配方还要解决另一件事。希望同一份模型既能跑一轮又能跑四轮，就要在训练中照顾浅层出口。McLeish 等人把平均轮数做成一条逐步上升的课程{{< cite 55 >}}。[课程学习那篇文章](/blog/posts/curriculum-learning/)里调的是每批读哪些数据，这里还可以调每批执行多少轮。

Dory2.0 给出了一个完整的例子。前 3.5T tokens 只跑一轮，后 3.5T 才进入混合深度训练。切换时加入的条件模块经过专门的零初始化，使新增轮次起初保留前一轮状态。之后每个微批次从 1 到 4 轮均匀抽取一次，让轮换的 10% 数据并行进程始终跑一轮，其余进程采用抽中的轮数。梯度合并后，深轮次更新也会包含单轮的训练信号{{< cite 16 >}}。

为什么团队报告的层执行成本只增加约 31%？前半程每个 token 执行 52 层。后半程按上述规则，平均轮数和层数为

$$
\begin{aligned}
\mathbb E[R]&=0.1+0.9\times2.5=2.35,\\
\mathbb E[L_{\rm exec}]&=28+24\times2.35=84.4.
\end{aligned}
$$

两段 token 一样多，全程相对单轮的层执行次数就是 $(52+84.4)/(2\times52)\approx1.31$。这是按层次数复核作者的估计。不同层的开销不等，不能把 1.31 当成实际 GPU 小时的倍率。这个配方的切换点在预训练中途，也没有回答只剩最后 10% 预算时要多快打开门。

<details class="technical-note">
<summary>为什么层间方向相近，折叠后还是可能失效？</summary>

给一个读出块送入 $h$ 或 $0.1h$，余弦相似度为 1。理想化地忽略归一化里的小常数，Pre-Norm 子层看到的输入也一样。然而残差相加后得到的是 $h+u$ 和 $0.1h+u$。同样的更新 $u$，在第二种情况下相对于主干大了十倍。

Thiombiano 和 Bentaleb 在表格基础模型里发现，有些预训练网络靠近末端时，未归一化的残差范数会明显上升。直接用反复执行的中段去接读出块，会漏掉原来的尺度变化，连概率校准也会受影响{{< cite 56 >}}。这项研究针对表格模型，值得带到语言模型里的是诊断方法。先看交给后段的向量方向，再看实际范数，以及下一个子层的相对更新量。

Fastino 的 GLiDE 技术文章从另一个方向说明同一件事。它在冻结的决策模型上比较了重复末段、重复中段、把中段拆成相邻两块再分别重复等方案，额外调用时还缩小了残差步长。该设置下，分段重复表现更好，第三次调用在部分任务上已有退步{{< cite 57 >}}。这也解释了为什么单测「把整段再跑一次」只能排除一种改造方式。
</details>

### 从底座续训和从助手模型改造

从预训练底座出发，首先要让原来的模块接受自己写出的状态。Marchenko 等人用一个可学习标量把原始输入混入后续轮次，同时对退出损失做平滑，让各深度都得到预测信号{{< cite 58 >}}。Elastic Latent Recurrence 则把轮次条件、更新门和同一次更新内的混合深度结合起来，专门检查只跑一轮时能否保留原有能力{{< cite 15 >}}。

这条路和从头就用循环，各有什么代价？Nanbeige4.2-3B 团队报告，在他们的全栈双轮方案里，从预训练开始就循环，效果优于先训练普通底座再转换。团队还比较了跨轮共用 KV 和分开保留 KV，最后选了后者{{< cite 59 >}}。GLM-5.4 则明确从已有底座续训。两者的共享区间、可用数据和起始模型不同。如果手中已经有一份底座，过去的预训练成本已付清。此时真正要比的是，同样一笔新增预算，用来转换结构或继续训练原模型，哪一种更划算？

从一个已经做完后训练、会写长解答的助手模型出发，问题又多了一层。它已经习惯把中间结果写进文本。现在给每个 token 多两轮内部计算，原来的策略未必知道怎么利用它们。

ReDAPT 把中间层执行三遍。先用解题示范做监督微调（SFT），再在学生自己生成的前缀上做在策略蒸馏（OPD）。论文表 1 里，Qwen3-8B 在 AIME 2026 上的平均准确率如下，四项都按同一套 Avg@32 口径报告{{< cite 60 >}}。

| 同一底座 | 只做 SFT | SFT 后再做 OPD |
| --- | ---: | ---: |
| 单轮 | 69.58% | 80.52% |
| 中段三轮 | 79.38% | 86.35% |

如果只拿原始模型的 68.44% 和右下角的 86.35% 比，会把后训练本身的作用也算给循环。固定完整后训练流程，差值是 5.83 个百分点。再比较两列还能看出，单轮也从 OPD 获得了很大的收益。这个对照仍允许三轮模型在每个 token 上做更多计算。

Xie 等人在 9B 和 27B 混合架构上冻结首尾，训练共享中段和门控。只看两边都恰好消耗 1,024 个思考 token 的配对样本，双轮在数学和科学问题上分别高出 4.8 和 4.7 个百分点{{< cite 61 >}}。这排除了这些样本上多写文字的解释，同时也限定了样本范围。若要回答同样推理 FLOPs 下是否值得，还要允许单轮模型把省下的算力花在更长输出或更大模型上。Sukthanker 和 Cameron 加上这层对照后，在所测模型中只有 0.8B 版本同时胜过两种基线{{< cite 62 >}}。

<details class="technical-note">
<summary>同一适配器只跑一轮，能排除哪些解释？</summary>

Jason Titus 在 DeepSeek-V4.1-Flash-1214 的社区评测里，把同一适配器切换到单轮，在统一 64K 窗口下比较了 383 项任务。双轮解出 355 项，同一适配器单轮解出 342 项{{< cite 63 >}}。它回答了开头的第一个问题，训练好的适配器确实依赖额外计算。

Bojie Li 的另一组评测给单轮模型也单独训练一份 LoRA，控制底座、数据、步数和种子。在他测试的 Qwen3.5、Qwen3.6 配置上，短解答训练数据本身就解释了相当一部分长度下降，循环还能再节省一部分{{< cite 64 >}}。两项社区评测用的模型和任务不同，数字不适合横向排名。可以复用的是对照的层次，先关掉已训练的循环，再看专门训练过的单轮替代品。
</details>

### 续训时，共享权重会让旧知识忘得更快吗 {#loop-replay}

一次更新会同时改变所有轮次。直觉上，用同一组参数反复计算，学新知识时也许更容易破坏旧能力。可要是同一学习率下，它连新知识也学得更多呢？

Larkin 的一项小模型研究先用 FineWeb-Edu 预训练，再按时间顺序读四个月的维基百科编辑记录。下表把新领域验证损失的**下降**记作学到多少，把旧领域验证损失的**上升**记作忘了多少。两列单位都是 nat，取三个种子的均值。表中的学习率和每批旧数据占比都指续训阶段{{< cite 65 >}}。

| 结构 | 峰值 LR | 旧数据 | 学到 ↑ | 忘掉 ↓ |
| --- | ---: | ---: | ---: | ---: |
| 3 层 × 1 | $3\times10^{-4}$ | 0 | 0.576 | 0.667 |
| 3 层 × 4 | $3\times10^{-4}$ | 0 | 0.607 | 0.830 |
| 3 层 × 4 | $10^{-4}$ | 0 | 0.583 | 0.538 |
| 3 层 × 4 | $3\times10^{-4}$ | 25% | 0.620 | 0.110 |

比较前两行，同样的峰值学习率下，循环模型学得更多，也忘得更多。比较第一、三行，把循环模型的峰值降到原来的三分之一，两边在新领域的进步接近，循环模型在旧领域的损失反而少涨了约 0.13。再看第二、四行，保留原学习率，把每批四分之一的样本换回预训练数据，遗忘量从 0.830 降到了 0.110。

表里的「3 层 × 4」指同样三层执行四轮。单轮对照和循环模型参数量相近，执行深度相差四倍。换成同样执行十二层的独立模型，谁忘得更多没有稳定排序。这是小规模续训的结果。对我来说，最值得带走的是比较方法。先定好新任务要学到什么程度，再一起选**循环轮数、学习率和旧数据比例**，看旧任务要为此付出多少损失。

### 深轮次能给浅轮次当老师吗

拿单轮模型已经生成的解答，逐个位置固定前缀，让更深的同一模型也看一遍。若学生选了 $y_t$，深轮次给它的概率比浅轮次高，可以用两者的对数概率差作为学习信号。Dory2.0 用的就是这种形式{{< cite 16 >}}。

$$
A_t=\log p_{r+1}(y_t\mid x,y_{\lt t})
    -\log p_r(y_t\mid x,y_{\lt t}).
$$

这里的导师分数停止求导。Dory2.0 让第 2、3、4 轮分别教第 1、2、3 轮，最深的教师固定在蒸馏开始时的权重上。每个学生都在自己走到的前缀上得到反馈，教师看到的包括学生自己犯过的错。

共享参数让这件事和通常的师生蒸馏有所不同。学生更新以后，使用同一套新权重的深轮次也会改变。LoopOPD 对比了冻结终轮教师和动态刷新教师{{< cite 66 >}}。LoopDistill 再追问另一个问题，如果几个深度会写出不同的解题过程，应不应该给它们看同一份示范？它为选中的深度分别生成监督目标，并以终轮为参照处理梯度方向上的冲突{{< cite 67 >}}。读这些结果时，要同时看学生从哪一轮采样、老师在哪些前缀上打分、老师的权重是否更新。

### 强化学习时，奖励应该给哪一轮 {#loop-rl}

假设模型只从最后一轮采样，解完整道题才得到一个对错奖励。第一轮给「大阪」高分，最后一轮选中「日本」。如果把这个正奖励直接乘到每一轮对「日本」的对数概率上，就连第一轮也会被鼓励直接说出国家。可这条回答是最后一轮采样的，第一轮没做过这个选择。

ELGO 在最后一轮的 GRPO 目标之外，另加一个逐 token 蒸馏项。它保留一份暂时冻结的模型，在相同前缀下读出首轮和末轮的词表分布 $p_1,p_R$，教师分布为{{< cite 68 >}}

$$
p_{\rm teacher}\propto p_R\left(\frac{p_R}{p_1}\right)^w.
$$

论文取 $w=0.5$。如果一个词的概率从首轮到末轮变成四倍，另一个词保持不变，前者相对后者的概率比就在末轮基础上再翻一倍。它把首尾两轮之间的变化当作学习信号，无须真的再执行一轮。这个信号也可能放大错误，所以结果奖励仍在，教师在满足 KL 条件时才刷新。

<details class="technical-note">
<summary>同一份权重，为什么采样时和回放时的概率还会不一致？</summary>

采样时，可以把多个位置的深轮计算攒到一起再执行。训练时，整段回答都已经有了，常常换成一次并行计算。实数下等价的计算图，改变分组和运算顺序后，在浮点数下仍可能得到不同的对数概率。ScaleRLT 在长度 4,096、FP32 的一组比较里看到，约 18% 的采样 token 偏差超过 $10^{-5}$。这个比例量的是超过给定阈值的次数，不能读成答案错了 18%{{< cite 69 >}}。

把按采样次序回放的对数概率写成 $\ell_s$，训练时并行重算的值写成 $\ell_d$。用 $\operatorname{sg}$ 表示保留数值、停止求导，就有

$$
\tilde\ell=\ell_d+\operatorname{sg}(\ell_s-\ell_d).
$$

按代数式，前向取 $\ell_s$，反向取 $\nabla_\theta\ell_d$。若回放复现了采样时的数值，权重还没更新时，新旧策略的概率比就回到 1。这个做法针对同一策略的数值差异。若有意换了退出规则或可见上下文，两边代表的策略就可能已经不同。
</details>

## 推理时，什么时候值得再跑一轮

### 两轮有用，第三轮还会更好吗

回看 LoopTitan 附录 D.2 的另一张图。把固定两轮训练的 Muon 模型直接改成一轮或三轮，验证损失分别比两轮高 121.2 和 21.4 mBPB{{< cite 1 >}}。这里用的是验证集，开头的 120.9 来自测试集。权重可以继续调用，后段却未必学过如何读取第三轮的状态。

再看训练时就覆盖了多种轮数的 Dory2.0。按 NVIDIA 对 13 项评测的汇总口径，同一个检查点跑一到四轮，平均分依次为 43.3、55.0、57.8 和 58.6{{< cite 16 >}}。第二轮多拿 11.7 分，第四轮只再多拿 0.8 分。两篇文章的模型和指标都不同，不能把差异归因于某一种训练技巧。它们提示我们分别检查两件事，额外的轮次是否有用，以及多出来的收益能否覆盖多出来的成本。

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

最前面的 2 对应 K 和 V。这里数的是产生缓存的注意力层。Dory2.0 的共享段有 24 层，只有 3 层是注意力，全模型一轮合计 6 层注意力。跑四轮时要保存 $3+4\times3=15$ 份注意力 KV，是单轮的 2.5 倍。它也提供只保留最后一轮 KV 的选项，注意力缓存因此回到单轮大小。代价是四轮时在报告的十项评测上平均下降约 1.4 分，GDP 层仍然有逐轮的定长状态{{< cite 16 >}}。

### 哪一轮可以退出

有些模型让每个 token 自己决定跑多深。Ouro 的退出门在第 $r$ 轮给出条件退出概率 $\lambda_r$。如果最多允许 $R$ 轮，那么前面各轮都要先留下来，这一轮才有机会退出{{< cite 70 >}}。

$$
\begin{aligned}
q_r&=\lambda_r\prod_{j\lt r}(1-\lambda_j),\quad r\lt R,\\
q_R&=\prod_{j\lt R}(1-\lambda_j).
\end{aligned}
$$

例如最多三轮，前两轮的条件退出概率都是一半，最终分配给三轮的概率是 $1/2,1/4,1/4$。如果按分布抽样，期望执行 1.75 轮。Ouro 还给出按累积概率阈值退出的确定性策略。阈值取 0.7 时，这个例子会在第二轮退出。二者的平均计算量要按实际策略分别统计。

现在考虑一个已经在第一轮退出的 token。下一个 token 跑到第三轮时，上一个 token 的第三轮 KV 在哪里？Mixture-of-Recursions 给出了两种做法。可以让后续轮次只访问走到相同深度的 token，也可以统一读取所有 token 第一轮的 KV{{< cite 71 >}}。前者缩小了可见上下文，后者保留位置但改变了表示。选退出策略时就得一并决定这个问题。

这里有三个看似相似、实现上却不同的选择。

| 部署需求 | 决策信号 | 容易忽略的代价 |
| --- | --- | --- |
| 请求到来时就定好两轮或四轮 | 预算、当前进度、每步跨度 | 直接截取长轨迹的前两步，可能没到能读出答案的位置 |
| 每个 token 自己决定何时退出 | 出口概率、置信度或预测变化 | 退出的 token 在后续轮次可能缺 KV |
| 逐步求近似不动点 | 相邻状态或映射残差 | 变化很小仍可能得到错误答案 |

LoopFormer 处理第一种需求。把一条轨迹的总进度记为 1，两步走完时每步跨 $1/2$，四步走完时每步跨 $1/4$。它把当前时间和步长一起送入共享块，并用一致性训练约束不同长度的路径{{< cite 72 >}}。这就解释了为什么「用两步走完全程」和「四步方案算到一半停下」不等价。

第三种可以看 Fixed-Point Reasoners，它用迭代残差控制停止，并在进展停滞时调整步长{{< cite 73 >}}。LeapStep 在 Huginn 上还发现，预测出来的状态更接近目标时，后面反而可能多走几轮。因为早停看的是**接下来还会移动多少**，而预测误差量的是**现在离目标多远**，误差朝哪个方向也有影响{{< cite 74 >}}。

<details class="technical-note">
<summary>出口在学什么？先平均损失和先平均概率有什么区别？</summary>

固定一个真实 token $y$，把第 $r$ 轮分给它的概率记作 $p_r$，退出概率为 $q_r$。暂时放下熵正则，比较两个训练目标{{< cite 70 75 >}}。

$$
\begin{aligned}
L_{\rm exit}&=\sum_r q_r(-\log p_r),\\
L_{\rm mix}&=-\log\left(\sum_r q_r p_r\right).
\end{aligned}
$$

假如两个出口各占一半，一个给正确词 0.9，另一个只给 0.1。第一种损失约为 1.204，第二种约为 0.693。若两个出口都给 0.5，第一种降到 0.693，第二种保持不变。混合预测对这个 token 的概率相同，但两个出口单独使用时的表现不同。

更一般地，令 $s_r=q_r p_r/\sum_j q_jp_j$，代回去可得 $L_{\rm exit}-L_{\rm mix}=\mathrm{KL}(q\|s)\ge0$。Direct Mixture Optimization 直接优化第二种似然。若部署时采用确定的阈值退出，最终输出又取决于阈值选中的那一轮，两种训练损失都不能代替实际退出策略的评价。
</details>

评价早停也得小心。Lei 等人在 Ouro 的一组题上让一半题目提前交卷。按 token 或按字节归一化，同时用同一套规则选题和读答案，后续修订率分别为 13.00% 和 13.67%。保持字节读出规则、只换成按 token 选题，修订率升到 25.67%{{< cite 76 >}}。要知道选择器能否识别「已经答稳」的题，得先固定答案怎样计分。还要单独报告正确率，因为一直答错也可以很稳定。

### 谁写的缓存，会改变谁胜出

Li 和 Li 在四轮 Ouro 上比较了两种都只保留两份 KV 的策略{{< cite 77 >}}。把每一轮读取的历史 KV 来源依次写成四个数字。

- **1133** 保留第一、三轮。前两轮读历史的第一轮 KV，后两轮读第三轮 KV。
- **1222** 保留第一、二轮。第一轮读历史的第一轮 KV，其余三轮都读第二轮 KV。

直觉上，1133 能读到更晚的表示，或许更好。先用原生的 1234 策略写完整段前缀，只在最后打分时切换读取方式，结果确实如此。再让两种策略各自从头处理前缀，排序就反过来了。

{{< loop_figure "cache" >}}

在 Ouro-1.4B 上，1133 从领先 4.38 个百分点变成落后 8.04 个百分点。为什么会翻转？1133 虽然不保存第二轮的 KV，第二轮却已经改读了历史的第一轮 KV。它算出的隐藏状态会送进第三轮，从而改变第三轮**写给未来 token** 的内容。原生前缀把这部分影响藏起来了。只在最后一个位置换读取规则，测到的是借用别人写好的缓存时谁读得好{{< cite 77 >}}。

实际推理系统还有折中方案。按照 SGLang 的 GLM-5.4 实现，第一轮稀疏注意力选出至多 2,048 个历史位置。第二轮拿自己的新查询给这些位置重新打分，并一起考虑本轮最近 128 个位置，用同一个归一化分母合并。这既保留了远处的信息，又不需要第二轮再完整搜索一次长前缀{{< cite 14 >}}。

IQuest-Coder-V1 的 LoopCoder 也让第二轮同时读两类信息。按技术报告 §2.1，第二轮查询分别读取第一轮的全局 KV 和本轮的局部因果上下文，再用学习到的门组合两路输出{{< cite 78 >}}。与前面 GLM 的例子相对照，值得分别标明三个细节，第一轮留下了哪些位置、第二轮是否重新打分、两组注意力是共同归一化还是分别算完再混合。

IBM 的 Looped Prediction Transformer 也把长距离信息和近期信息分开。第一轮为所有后续轮次建立上下文，后续每轮另外保留最近 64 个位置的局部窗口{{< cite 79 >}}。因此「共享一份长缓存」可以和「每轮有自己的短期状态」同时成立。和 1133、1222 的冻结模型对照相比，它还有一项差别，模型从训练时就在适应这种读写方式。

### 压缩 KV 时，究竟保留什么

第一轮和最后一轮各有缺点，还可以换一种存法。下面三种方法分别保留不同的信息。

- **保留汇总状态。** MELT 为每层、每个历史位置维护一份跨轮更新的潜在状态，门控决定保留多少旧值、写入多少新值，再投影出 K 和 V。除有界的局部窗口外，长期状态的份数不随轮数增长。论文还通过过渡训练和蒸馏让模型适应这种读写方式{{< cite 80 >}}。
- **保留各轮之间的差异。** Looped Latent Attention 固定 token、层和头，沿轮次压缩 K、V 的轨迹，读取时重建这一轮需要的向量。只存低维编码能增加容量。若为低延迟直接缓存重建后的完整向量，节省的空间就不能再算一次{{< cite 81 >}}。
- **保留分块计算的结果。** Read Once, Loop Many 从各轮已经共用一套 KV 的情形出发，把远处前缀分块。部分轮次完整读取，其余轮次随新查询调整块权重，重点重读近处位置和最相关的块{{< cite 82 >}}。它要减少的是同一份长缓存被反复读取的流量。

以 DLA 为例，先只看一个位置的两个键向量 $k_1,k_2$。写成均值 $m=(k_1+k_2)/2$ 和差异 $d=(k_1-k_2)/2$，就有 $k_1=m+d$、$k_2=m-d$。存下完整的 $m,d$ 一点也没省。真正节省空间的是保留全维的均值，只给差异分配少量维度。DLA 把这种分解推广到多轮，滑动窗口版本还给最近的 token 保留精确的 KV{{< cite 83 >}}。如果真正区分两轮的线索恰好藏在差异里，压缩后还得看任务能否继续做对。

所以我会分开记录两个数。一份请求常驻多少字节，决定显存能放下多少并发请求。每生成一个 token 还要搬运多少字节，会影响解码时间。只看到 KV 压缩倍数，很难推断服务速度。

## 答案变短，算力就省了吗

把一次请求粗略拆成读入提示和逐 token 生成两部分。若输出 $N$ 个 token，第 $t$ 个 token 用 $R_t$ 轮，已有上下文长度为 $S_t$，总成本是

$$
C_{\rm req}=C_{\rm prefill}+
\sum_{t=1}^{N} C_{\rm decode}(R_t,S_t).
$$

假设暂时忽略提示成本和上下文变化，开启第二轮后每 token 成本变为原来的 1.5 倍。要让总生成成本下降，输出长度就必须降到原来的三分之二以下。只报「思维链短了 20%」，按这个假设算，反而要多花 $1.5\times0.8-1=20\%$ 的计算。

还有一个容易误判的地方。一道题答错时，模型可能一直生成到长度上限。提高准确率后，原来冗长的错误尝试变成了短得多的正确答案。平均长度当然会下降，但这和把原本就能答对的题算得更简洁，是两种收益。

Chen 等人把同一问题的回答按两边都对、两边都错、由错变对、由对变错分组。在六组从普通模型增加每 token 计算量的比较里，正确性发生变化的回答对平均长度净下降的贡献为 61.8% 到 91.9%。他们还把已经预训练好的共享块逐轮复制，保持微调起点的函数和每 token 执行路径一致，再让各份权重独立更新。在这些对照中，共享本身没有带来稳定的短答案优势{{< cite 84 >}}。

我更愿意把一次请求的耗时和解出一道题的成本都报出来。把所有尝试的成本加起来，失败的也算，再除以成功次数，就得到每次成功的平均成本。NVIDIA 对 Dory2.0 的估算很能说明问题。相对单轮，两轮在 13 项评测中的 10 项降低了每次成功的生成成本，四轮只在 6 项上更低。与此同时，四轮的平均分仍然最高{{< cite 16 >}}。

### 让两轮计算重叠，先看依赖关系 {#loop-serving}

对于同一个 token，第二轮需要第一轮的输出，直接把两轮放在两张卡上也得等。能够重叠的工作，通常来自别的 token、别的请求，或者尚未验证的候选。先分清最慢的是哪一段。

| 慢在哪里 | 代表做法 | 哪一部分改变了 |
| --- | --- | --- |
| 长提示，第一枚 token 出得慢 | LoopExit | 大部分提示位置提前退出，生成时仍跑完所有轮次 |
| 单请求逐 token 等待 | Parallel Loop Transformer | 调整跨位置的依赖，让不同 token 的轮次并行 |
| 浅层经常能猜中下一个词 | LoopSpec | 浅层先起草，深层决定能否接受 |
| 多卡流水线有的忙、有的闲 | GLM-5.4 的流水线布局 | 调整共享块和 KV 在设备上的位置 |

**先看预填充。** LoopExit 让大部分提示 token 在中间轮次就停下，只有最后一个局部窗口继续往后算。后面仍需要看远处时，就借用退出轮次的同层 KV。这样缩短的是读入提示的过程，生成时没有少跑一轮{{< cite 85 >}}。长文档问一句短问题，和短提示生成几千字，受益比例会不同。

**再看跨 token 并行。** Parallel Loop Transformer 把上一轮的状态向右移一个位置。省略细节后，第二轮在位置 $t$ 读的是 $e_t+h_{t-1}^{(1)}$，从而可以与位置 $t$ 的第一轮重叠{{< cite 86 >}}。代价是依赖关系变了，已有模型不能只改执行顺序就保证输出相同。

**如果要保留原模型的目标分布**，LoopSpec 的做法是先用浅轮次猜下一个 token，让基于这个猜测的后续计算提前开始。等当前 token 走完深轮次，再验证草稿。接受就沿用提前完成的部分，拒绝就丢掉不匹配的分支。它还可以在更深的中间轮次准备一个备选{{< cite 87 >}}。能快多少取决于草稿的接受率、并行资源，以及拒绝后要丢掉多少工作。

换成一次起草一整块，前面猜错一个词，后面几块都可能白算。LoopLattice 让起草器对前缀的每个位置读取当下最深的可用 KV。中间轮可以改掉暂定结果，只有最后一轮按顺序确认 token{{< cite 88 >}}。这里的等价性有明确范围，论文保证的是精确算术下与贪心自回归解码一致。

**最后看多卡。** Fireworks 在 GLM-5.4 长提示预填充里比较了两种布局。一种是把中段分到两级，同一个片段先后经过两级，再回到第一级，中间穿插别的请求填补空闲。另一种是把中段做成一个更宽的双卡阶段，两轮都在这里完成。两种方式都让首轮 KV 留在后续需要它的位置。文中单条长提示下的部分速度比较来自实测轨迹上的模型估计，不能当作不同并发下的统一加速比{{< cite 89 >}}。

还有一种更朴素的瓶颈。Lu 等人在 RTX 5090 上对 Ouro 做了分析，batch 为 1 时，把四轮合并提交，提交次数从 6 降到 3，吞吐却只有原来的 0.99 倍。减少提交次数不等于减少 GPU 内部的工作。他们还区分了逐位一致、生成序列相同、需要重新检查任务精度的优化{{< cite 90 >}}。把推理加速结果排在同一张表里时，我会保留这一列。

## 从语言模型走到递归推理器

### HRM 和 TRM 在循环什么

前面一直在问，一个 token 输出前要穿过多少层。换成解数独，模型可以同时维护一整张棋盘。此时自然的问题变成，**哪些状态应该频繁改，哪些状态应该留到下一次才改？**

HRM 有两套不同的循环模块。设 $x$ 是题目表示，$l$ 是更新较快的低层状态，$h$ 是更新较慢的高层状态。把一个周期单独拿出来看，先保持 $h$ 不变，让低层运行 $T$ 次，最后再用新得到的 $l_T$ 更新一次高层{{< cite 91 >}}。

$$
\begin{aligned}
l_i&=f_L(l_{i-1},h,x),\quad i=1,\ldots,T,\\
h'&=f_H(h,l_T).
\end{aligned}
$$

TRM 又把两种更新交给同一个小网络。它把当前候选答案的表示记作 $y$，另有潜在状态 $z$。根据论文伪代码，可以把一轮修订概括成{{< cite 92 >}}

$$
\begin{aligned}
z&\leftarrow f_\theta(x,y,z)\quad\text{重复 }n\text{ 次},\\
y&\leftarrow f_\theta(y,z)\quad\text{更新一次}.
\end{aligned}
$$

这里的 $y$ 是可以经输出头读成答案的连续表示。想象棋盘里有两个冲突的数字，模型可以先在 $z$ 里传播行、列、宫的限制，再去修改 $y$。这个比喻用来解释读写顺序，不能据此认定某个隐藏单元真的存着一条数独规则。

两种方法的「一轮」都包含多次网络调用。拿它们和语言模型对比时，除了统计调用次数，还要看每次更新的是整张网格、一个查询向量，还是当前 token 的表示。对了多少个格子和下一词交叉熵也没有统一换算关系。

### 视觉、检索和控制分别怎么用

如果「共享层天然适合迭代细化」这个直觉成立，同一模型里最值得循环的应该是那些能反复改进同一个对象的部件。跨任务的结果把这个判断说得更具体。

**图像和视频。** 生成视频时有两层循环。外层采样器沿噪声水平推进，内层网络可以在同一个噪声水平下重用一组块。Zuo 等人把六个块各调用两次，只改变第二次调用的时机。立即重复最能保留输入图像，间隔两个块时文本对齐最好，整段再跑一遍则让图生视频的去噪误差最低{{< cite 93 >}}。这和前面的 $A,B,A,B$ 例子呼应，也说明不能拿去噪损失替代所有生成指标。

商汤的 Looped MMDiT 技术文章讨论了文生图中类似的退化。它把两个问题分开处理，用中间监督和跨轮蒸馏让浅轮也得到信号，再用自调制注意力控制每次写入，尽量保留每个位置的局部信息{{< cite 94 >}}。这与语言模型里区分「跑多少轮」和「每轮改多少」是同一个设计选择。

**检索。** Loop2Vec 把循环模型改造成检索器，在输出向量前沿深度做更多计算。在它对 Ouro 的对照中，循环与额外的连续思考位置表现接近，叠加使用没有额外增益{{< cite 95 >}}。

**控制和规划。** GameLoop 让一个动作序列中置信度较高的动作先固定下来，第二轮集中修改剩余动作{{< cite 96 >}}。LoopDrive 把感知、轨迹生成和轨迹打分拆开比较。前两项能从选择性循环中受益，把同样的处理用到打分模块却略有退步{{< cite 97 >}}。如果重跑整套系统来不及，先找出什么对象需要修订，往往比先定全模型循环几次更有用。

### 只检查最终答案还漏了什么

部署一个能按预算切换轮数的模型，相当于同时提供了多个可用出口。某一轮答对、下一轮改错，或者浅层与深层的拒答行为不同，都会被最终平均分掩盖。Wang 等人在 Ouro 的不同深度上发现，同一类问题的安全表现并不保证随轮数单调改善{{< cite 98 >}}。Thinking Machines 对 Inkling 可变轮数研究模型的初步分析则没有在其评估设置中看到明显的思维链可监测性下降{{< cite 7 >}}。前者评估不同出口会给出什么回答，后者评估旁观者能从写出的过程里看出多少信息，两个指标不能相互替代。

## 回到第二轮

如果只知道「去掉第二轮以后，loss 涨了」，我们已经知道模型学会了依赖这段计算。接下来还差三个判断。

**它依赖的是什么？** 如果关心推理，看替换第一轮状态后，下一轮能否拿着新的中间结果，在原来的上下文中继续完成任务。能从状态里读出「大阪」是第一步，能用大阪在另一张表里找到 7，证据更强。

**这段计算要不要共享权重？** 如果关心架构，先把执行深度相同的独立模型摆在旁边。对 MoE，还要交代多出来的层从哪里拿参数。把每层 88 个专家拆成两层各 44 个，和原样复制 88 个专家，回答的是两个不同的预算问题。

**这段计算值得花在哪里？** 如果关心部署，把前缀写入、逐轮 KV、实际生成长度和失败尝试都算进去。最后留下的可能是第二轮，也可能是更长的上下文、更大的批量，或多一次独立尝试。

我觉得 Loop 最有意思的地方，在于它让我们可以分别决定一段网络**存几份、用几次、每次接着什么信息算**。前两个数能从结构图里读出来。第三个问题，要顺着第一轮写出的状态，一直追到第二轮怎样用它。

## 按问题查阅 Awesome-Loop {#loop-reading}

下面把 [Awesome-Loop 主题索引](https://github.com/JiwenJ/Awesome-Loop/blob/ab2e0be53cbf29ddbcc7532a60956e1eff43617b/README.md#browse-by-topic)和[阅读指南](https://github.com/JiwenJ/Awesome-Loop/blob/ab2e0be53cbf29ddbcc7532a60956e1eff43617b/docs/reading-guide.md)合在一起。按原始链接去重，共 94 项。想理解推理过程可以先读「跨轮计算与诊断」，关心已有检查点可以先读「改造与后训练」，要部署则从「推理与缓存」开始。点名称看原文，点「正文」回到文中首次引用的位置。「延伸阅读」列出相关工作，留给想继续追问的读者。

{{< loop_reading >}}

完整时间线还包括更多任务、实现、研究笔记和后续版本，可从 [Awesome-Loop 主目录](https://github.com/JiwenJ/Awesome-Loop#papers-and-resources) 继续查阅。正文中的训练和评测数字来自所引论文或项目公开记录。

<details class="technical-note">
<summary>正文引用与公开记录（98 项）</summary>

{{< references >}}

</details>

## 引用本文

{{< cite_article >}}
