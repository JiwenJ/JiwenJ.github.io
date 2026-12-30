#!/usr/bin/env python3
"""用精确动态规划联合选择数据配比与学习率（仅使用 Python 标准库）。

模型：x[0] = 0，x[t+1] = (1-eta[t])*x[t] + eta[t]*p[t]，
目标：最小化 (1-x[T])**2/2。每步 p 是一次平均梯度更新内的目标数据比例。

默认四步示例：
    python3 curriculum-lr-dp.py

八步示例（保持默认的上下限、首尾值与 0.1 格点）：
    python3 curriculum-lr-dp.py --steps 8 --data-budget 40 --lr-budget 24

所有控制参数与预算均输入整数格数，例如默认 --data-den 10 表示 p=k/10，
--data-budget 20 表示 sum(p)=20/10=2；--lr-budget 12 表示 sum(eta)=1.2。
数据非降、学习率非增，首尾值固定，两项累计预算精确满足。

状态为 (累计数据格数, 累计 LR 格数, 上个数据格数, 上个 LR 格数)。相同状态
只保留最大的 x，因为未来可选控制相同，更新对 x 非降，且 0<=x<=1 时更大的
x 对本目标更好。此压缩不适用于任意中间目标、eta>1 或一般 AdamW 训练。
本程序认证给定有限格点上的全局最优，不声称连续控制域或真实模型上的最优。
"""

import argparse
from dataclasses import dataclass
from fractions import Fraction
from typing import Dict, Optional, Tuple


State = Tuple[int, int, int, int]


@dataclass(frozen=True)
class Problem:
    steps: int = 4
    data_den: int = 10
    data_min: int = 2
    data_max: int = 8
    data_first: int = 2
    data_last: int = 8
    data_budget: int = 20
    lr_den: int = 10
    lr_min: int = 1
    lr_max: int = 5
    lr_first: int = 5
    lr_last: int = 1
    lr_budget: int = 12

    def validate(self) -> None:
        if self.steps < 2:
            raise ValueError("--steps 至少为 2，首步和末步分别占一次更新。")
        if self.data_den < 1 or self.lr_den < 1:
            raise ValueError("两项分母必须是正整数。")
        if not (
            0 <= self.data_min <= self.data_first <= self.data_last
            <= self.data_max <= self.data_den
        ):
            raise ValueError("数据格数需满足 0 <= min <= first <= last <= max <= den。")
        if not (
            0 <= self.lr_min <= self.lr_last <= self.lr_first
            <= self.lr_max <= self.lr_den
        ):
            raise ValueError("LR 格数需满足 0 <= min <= last <= first <= max <= den。")
        n = self.steps
        if not (
            (n - 1) * self.data_first + self.data_last <= self.data_budget
            <= self.data_first + (n - 1) * self.data_last
        ):
            raise ValueError("数据预算与步数、首尾值及非降约束不相容。")
        if not (
            self.lr_first + (n - 1) * self.lr_last <= self.lr_budget
            <= (n - 1) * self.lr_first + self.lr_last
        ):
            raise ValueError("LR 预算与步数、首尾值及非增约束不相容。")


@dataclass(frozen=True)
class Record:
    numerator: int
    previous: Optional[State]


@dataclass(frozen=True)
class Result:
    data: Tuple[int, ...]
    learning_rates: Tuple[int, ...]
    x: Fraction
    loss: Fraction
    layer_sizes: Tuple[int, ...]


def solve(problem: Problem) -> Result:
    """返回有限格点上的全局最优序列；所有状态比较均为整数精确比较。"""
    problem.validate()
    initial = (0, 0, problem.data_first, problem.lr_first)
    layers: list[Dict[State, Record]] = [{initial: Record(0, None)}]
    lr_power = 1

    for step in range(problem.steps):
        following: Dict[State, Record] = {}
        remaining = problem.steps - step - 1
        for state, record in layers[-1].items():
            used_data, used_lr, previous_data, previous_lr = state
            if step == 0:
                data_choices = (problem.data_first,)
                lr_choices = (problem.lr_first,)
            elif remaining == 0:
                data_choices = (problem.data_last,)
                lr_choices = (problem.lr_last,)
            else:
                data_choices = range(previous_data, problem.data_last + 1)
                lr_choices = range(problem.lr_last, previous_lr + 1)

            for data in data_choices:
                next_data = used_data + data
                # 所有剩余数据 >= data，且末步必须为 data_last。
                data_minimum = (
                    (remaining - 1) * data + problem.data_last if remaining else 0
                )
                data_maximum = remaining * problem.data_last
                if not (
                    next_data + data_minimum <= problem.data_budget
                    <= next_data + data_maximum
                ):
                    continue

                for lr in lr_choices:
                    next_lr = used_lr + lr
                    # 所有剩余 LR <= lr，且末步必须为 lr_last。
                    lr_minimum = remaining * problem.lr_last
                    lr_maximum = (
                        (remaining - 1) * lr + problem.lr_last if remaining else 0
                    )
                    if not (
                        next_lr + lr_minimum <= problem.lr_budget
                        <= next_lr + lr_maximum
                    ):
                        continue

                    # 第 t 步后所有 x 共有分母 data_den * lr_den**t。
                    # x' 的分子 = (lr_den-lr)*分子 + lr*data*lr_den**t。
                    # 因而比较整数分子即可，不需要浮点或逐状态 Fraction。
                    numerator = (
                        (problem.lr_den - lr) * record.numerator
                        + lr * data * lr_power
                    )
                    next_state = (next_data, next_lr, data, lr)
                    existing = following.get(next_state)
                    if existing is None or numerator > existing.numerator:
                        following[next_state] = Record(numerator, state)

        if not following:
            raise ValueError("没有满足全部格点、首尾值、单调性与精确预算的序列。")
        layers.append(following)
        lr_power *= problem.lr_den

    best_state = max(layers[-1], key=lambda state: layers[-1][state].numerator)
    best_numerator = layers[-1][best_state].numerator
    x = Fraction(best_numerator, problem.data_den * lr_power)
    data_path = []
    lr_path = []
    state = best_state
    for step in range(problem.steps, 0, -1):
        data_path.append(state[2])
        lr_path.append(state[3])
        previous = layers[step][state].previous
        assert previous is not None
        state = previous
    return Result(
        data=tuple(reversed(data_path)),
        learning_rates=tuple(reversed(lr_path)),
        x=x,
        loss=(1 - x) ** 2 / 2,
        layer_sizes=tuple(len(layer) for layer in layers[1:]),
    )


def decimal(value: Fraction) -> str:
    """浮点数仅用于展示，不参与优化或比较。"""
    return format(float(value), ".12g")


def sequence(values: Tuple[int, ...], denominator: int) -> str:
    return "[" + ", ".join(decimal(Fraction(v, denominator)) for v in values) + "]"


def main() -> None:
    parser = argparse.ArgumentParser(
        description="精确联合选择非降数据配比与非增 LR；所有输入均为整数格数。",
        epilog="例：--steps 8 --data-budget 40 --lr-budget 24",
        formatter_class=argparse.ArgumentDefaultsHelpFormatter,
    )
    parser.add_argument("--steps", type=int, default=4, help="实际更新次数")
    for group_name, prefix, defaults in (
        ("数据格点：p = data / data-den", "data", (10, 2, 8, 2, 8, 20)),
        ("LR 格点：eta = lr / lr-den", "lr", (10, 1, 5, 5, 1, 12)),
    ):
        group = parser.add_argument_group(group_name)
        for name, value, description in zip(
            ("den", "min", "max", "first", "last", "budget"),
            defaults,
            ("格点分母", "每步下限格数", "每步上限格数", "首步格数", "末步格数", "累计格数"),
        ):
            group.add_argument(
                f"--{prefix}-{name}", type=int, default=value, help=description
            )
    args = parser.parse_args()
    problem = Problem(**vars(args))
    try:
        result = solve(problem)
    except ValueError as error:
        parser.error(str(error))

    print(f"更新次数：{problem.steps}；有限格点联合全局最优解")
    print(f"数据格数：{list(result.data)} / {problem.data_den}")
    print(f"数据配比：{sequence(result.data, problem.data_den)}")
    print(f"LR 格数： {list(result.learning_rates)} / {problem.lr_den}")
    print(f"LR 序列： {sequence(result.learning_rates, problem.lr_den)}")
    print(f"累计数据配比：{decimal(Fraction(sum(result.data), problem.data_den))}")
    print(f"累计 LR：{decimal(Fraction(sum(result.learning_rates), problem.lr_den))}")
    print(f"终点 x：{decimal(result.x)}（精确值 {result.x}）")
    print(f"终点 loss：{decimal(result.loss)}（精确值 {result.loss}）")
    print(f"每步保留状态数：{list(result.layer_sizes)}")


if __name__ == "__main__":
    main()
