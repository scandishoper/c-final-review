// The original workbook stays in questions.js. These exercises have independent, stable keys.
const C_EXAM = (() => {
  const fee = {
    id: 'fee', title: '多级分段收费 · 三档变式',
    task: '输入非负用量 x。前 100 单位每单位 1 元，超过 100 且不超过 200 的部分每单位 2 元，超过 200 的部分每单位 3 元。输出总费用，保留两位小数。',
    input: '250.5', output: '451.50',
    hint: '超过 200 后，前两档已经用满，先付 100 × 1 + 100 × 2 = 300 元。只有多出的 x − 200 单位按 3 元计算。每档都试一下边界。',
    code: `#include <stdio.h>

int main(void)
{
    double x, fee;
    scanf("%lf", &x);
    if (x <= 100)
        fee = x;
    else if (x <= 200)
        fee = 100 + (x - 100) * 2;
    else
        fee = 100 + 100 * 2 + (x - 200) * 3;
    printf("%.2f\\n", fee);
    return 0;
}`
  };

  // Each input / output pair is also a runnable boundary test for the reference solution.
  const programTests = {
    '1.8': [['0','0.00'],['99','99.00'],['100','100.00'],['101','102.00']],
    fee: [['100','100.00'],['101','102.00'],['200','300.00'],['201','303.00']],
    '3.1': [['1','0'],['2','1'],['97','1'],['121','0']],
    '3.4': [['18 48','6'],['17 17','17'],['35 12','1'],['100 10','10']],
    '7.2': [['2 4 6 8 10 2','0'],['2 4 6 8 10 9','-1'],['2 4 6 8 10 10','4']],
    '7.3': [['2 4 6 8 10 6','1'],['2 4 6 8 10 2','2'],['2 4 6 8 10 11','3']]
  };
  for (const id of ['6.1','6.2','6.3']) {
    programTests[id] = [['4 4 -2 0 1','-2 0 1 4 4'],['5 4 3 2 1','1 2 3 4 5'],['0 1 2 3 4','0 1 2 3 4']];
  }

  const programGroups = [
    ['多级分段收费', ['1.8','两档基础'], ['fee','三档变式']],
    ['素数判定', ['3.1','试除法']],
    ['最大公约数', ['3.4','辗转相除']],
    ['排序算法', ['6.1','交换'], ['6.2','冒泡'], ['6.3','选择']],
    ['二分查找', ['7.2','查下标'], ['7.3','计次数']]
  ];

  const fillGroups = [
    ['三角形判定和分类', ['1.5','判定'], ['1.6','分类']],
    ['数列求和', ['2.3','调和'], ['2.4','交错']],
    ['最大公约数', ['3.4','辗转相除']],
    ['整数处理', ['2.7','数字分解'], ['2.8','各位求和']],
    ['排序算法', ['6.1','交换'], ['6.3','选择']]
  ];

  // In each blank, the first form is shown as the reference, the rest cover common equivalents.
  const fill = [
    {
      id: '1.5', title: '三角形判定',
      question: '输入三条正整数边长，均不超过 1000。请补全三个判断，让函数仅在能组成三角形时返回 1。',
      code: `int triangle(int a, int b, int c)
{
    return a + b [1] c &&
           a + c [2] b &&
           [3] > a;
}`,
      answers: [['>'], ['>'], ['b + c','c + b']],
      why: '三组不等式要同时成立，每组都是严格大于。2、3、5 刚好满足 2 + 3 = 5，三点共线，不能组成三角形。'
    },
    {
      id: '1.6', title: '三角形分类',
      question: '已知三条边能构成三角形。先判断等边，再判断等腰，最后才是不等边。补全条件。',
      code: `void classify(int a, int b, int c)
{
    if (a == b [1] b == c)
        printf("Equilateral");
    else if (a == b [2] a == c [3] b == c)
        printf("Isosceles");
    else
        printf("Scalene");
}`,
      answers: [['&&'], ['||'], ['||']],
      why: '等边要满足两处相等，使用 &&。排除等边后，任意一对边相等即可归到等腰，使用 ||。拿 3、5、3 试一遍，能查出是否漏掉 a == c。'
    },
    {
      id: '2.3', title: '调和数列求和',
      question: 'n 为 1～100 的整数。补出循环上界和每次要加的项，求 1 + 1/2 + … + 1/n。',
      code: `double harmonic(int n)
{
    int i;
    double s = 0;
    for (i = 1; [1]; i++)
        s += [2];
    return s;
}`,
      answers: [['i <= n','n >= i','i < n + 1'], ['1.0 / i','1. / i','(double)1 / i','1 / (double)i','1.0 / (double)i']],
      why: '要包含第 n 项。即使 s 是 double，1 / i 也会先做整数除法。分子用 1.0 后，n = 4 时四项相加约为 2.0833。'
    },
    {
      id: '2.4', title: '交错数列求和',
      question: 'n 为 1～100 的整数。求 1 − 1/2 + 1/3 − 1/4 + … 的前 n 项和，补全符号初值、分母和变号操作。',
      code: `double alternating(int n)
{
    int i, sign = [1];
    double s = 0;
    for (i = 1; i <= n; i++) {
        s += sign * 1.0 / [2];
        sign = [3];
    }
    return s;
}`,
      answers: [['1','+1'], ['i','(double)i'], ['-sign','sign * -1','-1 * sign','0 - sign']],
      why: '第一项为正，所以 sign 初值为 1。每次累加之后再变号。n = 4 时，1 − 0.5 + 1/3 − 0.25 ≈ 0.5833。'
    },
    {
      id: '3.4', title: '最大公约数',
      question: 'a、b 都是正整数。用辗转相除法补全循环条件、余数和返回值。',
      code: `int gcd(int a, int b)
{
    int r;
    while ([1]) {
        r = [2];
        a = b;
        b = r;
    }
    return [3];
}`,
      answers: [['b != 0','b','b > 0','0 != b','0 < b'], ['a % b'], ['a']],
      why: '必须先算出余数，再更新 a 和 b。输入 48 和 18 时，依次得到 (18,12)、(12,6)、(6,0)。此时返回 a，即 6。'
    },
    {
      id: '2.7', title: '整数数字分解',
      question: '从个位开始逐位输出非负整数 n 的数字。要求输入 0 时也输出一位 0。',
      code: `void digits(int n)
{
    do {
        printf("%d ", [1]);
        n = [2];
    } while ([3]);
}`,
      answers: [['n % 10'], ['n / 10'], ['n > 0','n != 0','n','0 < n','0 != n']],
      why: '先用 % 10 取个位，再用 / 10 去个位。1020 的输出是 0 2 0 1。do…while 先执行一次，即使初值是 0 也能输出。'
    },
    {
      id: '2.8', title: '各位数字之和',
      question: '求非负整数 n 的各位数字之和。补全累加初值、当前个位和去掉个位的操作。',
      code: `int digitSum(int n)
{
    int s = [1];
    while (n > 0) {
        s += [2];
        n [3] 10;
    }
    return s;
}`,
      answers: [['0'], ['n % 10'], ['/=','= n /']],
      why: '4027 依次取出 7、2、0、4，总和是 13。n /= 10 会缩短整数，n %= 10 却只保留个位，可能让循环无法结束。'
    },
    {
      id: '6.1', title: '直接交换排序',
      question: '把数组 a 的 5 个整数按升序排列。固定第 i 个位置，依次与后面的元素比较，发现更小的立即交换。',
      code: `void exchange(int a[])
{
    int i, j, t;
    for (i = 0; i < 4; i++)
        for (j = [1]; j < 5; j++)
            if ([2]) {
                t = a[i];
                a[i] = a[j];
                a[j] = [3];
            }
}`,
      answers: [['i + 1','1 + i'], ['a[i] > a[j]','a[j] < a[i]'], ['t']],
      why: '从 i + 1 开始，比较 a[i] 和 a[j]，需要时立刻交换。5 3 4 1 2 经过第一趟变成 1 5 4 3 2。注意临时变量 t 保存的是覆盖前的值。'
    },
    {
      id: '6.3', title: '直接选择排序',
      question: '把数组 a 的 5 个整数按升序排列。每趟记住最小元素的下标 k，扫描完毕后再交换。',
      code: `void selection(int a[])
{
    int i, j, k, t;
    for (i = 0; i < 4; i++) {
        k = [1];
        for (j = i + 1; j < 5; j++)
            if (a[j] < [2])
                k = [3];
        if (k != i) {
            t = a[i];
            a[i] = a[k];
            a[k] = t;
        }
    }
}`,
      answers: [['i'], ['a[k]'], ['j']],
      why: 'k 是下标，a[k] 才是当前最小值。内层循环只更新下标，每趟至多交换一次。5 3 4 1 2 第一趟后是 1 3 4 5 2，与直接交换排序不同。'
    }
  ];

  const read = [
    {
      id: 'loop1', kind: '双重循环', title: '每轮输出的累加值',
      question: '写出屏幕上依次出现的四个整数。注意 s 在哪一行初始化。',
      code: `int main(void)
{
    int i, j, s = 0;
    for (i = 1; i <= 4; i++) {
        for (j = 1; j <= i; j++)
            s += j;
        printf("%d ", s);
    }
    return 0;
}`,
      out: '1 4 10 20',
      why: 's 在两层循环之前只清零一次。内层每次从 1 加到 i，printf 在内层结束后执行，所以每个 i 输出一个累计值。',
      trace: [['i','本轮累加','输出 s'],['1','1','1'],['2','1 + 2','4'],['3','1 + 2 + 3','10'],['4','1 + 2 + 3 + 4','20']]
    },
    {
      id: 'array1', kind: '数组、循环和函数', title: '返回下标还是元素',
      question: '先判断 f 的功能，再按顺序写出 k 和 a[k]。相同的最大值出现了两次。',
      code: `int f(int a[], int n)
{
    int i, k = 0;
    for (i = 1; i < n; i++)
        if (a[i] > a[k]) k = i;
    return k;
}

int main(void)
{
    int a[5] = {-5, -2, -7, -2, -8};
    int k = f(a, 5);
    printf("%d %d", k, a[k]);
    return 0;
}`,
      out: '1 -2',
      why: 'f 返回前 n 项中第一个最大值的下标。比较使用严格大于，相等时不更新。若改为 >=，最后就会得到下标 3。',
      trace: [['i','a[i]','更新后 k','a[k]'],['0（初始）','-5','0','-5'],['1','-2','1','-2'],['2','-7','1','-2'],['3','-2','1','-2'],['4','-8','1','-2']]
    },
    {
      id: 'loop2', kind: '双重循环', title: '跳过一轮与跳出循环',
      question: '写出程序最后输出的 s 和 j。先看两个 if 的先后顺序，再判断 break 跳出哪层循环。',
      code: `int main(void)
{
    int i, j, s = 0;
    for (i = 1; i <= 3; i++) {
        for (j = 1; j <= 4; j++) {
            if (i == j) continue;
            if (i + j > 5) break;
            s += j;
        }
    }
    printf("%d %d", s, j);
    return 0;
}`,
      out: '16 4',
      why: 'continue 跳过本次内层循环的剩余语句，再执行 j++。i = 3、j = 3 时先遇到 continue，因此到 j = 4 才 break。break 退出内层，不再执行 j++。',
      trace: [['i','加到 s 的 j','退出时 j','累计 s'],['1','2、3、4','5','9'],['2','1、3','4','13'],['3','1、2','4','16']]
    },
    {
      id: 'array2', kind: '数组、循环和函数', title: '函数修改数组',
      question: 'f 返回后，主函数中的数组会怎样变化？写出 printf 输出的四个整数。',
      code: `int f(int a[], int n)
{
    int i;
    for (i = 1; i < n; i++)
        a[i] += a[i - 1];
    return a[n - 1];
}

int main(void)
{
    int a[5] = {2, 1, 3, 2, 4};
    int x = f(a, 4);
    printf("%d %d %d %d",
           a[1], a[2], a[4], x);
    return 0;
}`,
      out: '3 6 4 8',
      why: '函数把前 n 个元素依次改为从开头累加到当前位置的和，返回这 n 个数的总和。下一轮使用的是刚更新的值。传入 n = 4，所以 a[4] 没有改变。',
      trace: [['i','本轮计算','主函数里的数组'],['初始','—','2 1 3 2 4'],['1','1 + 2','2 3 3 2 4'],['2','3 + 3','2 3 6 2 4'],['3','2 + 6','2 3 6 8 4']]
    },
    {
      id: 'loop3', kind: '双重循环', title: '只执行两趟排序',
      question: '每趟结束输出一对数。只做程序里规定的两趟，写出所有输出。',
      code: `int main(void)
{
    int a[5] = {5, 3, 4, 1, 2};
    int i, j, t;
    for (i = 0; i < 2; i++) {
        for (j = 0; j < 4 - i; j++) {
            if (a[j] > a[j + 1]) {
                t = a[j];
                a[j] = a[j + 1];
                a[j + 1] = t;
            }
        }
        printf("%d %d ", a[0], a[3]);
    }
    return 0;
}`,
      out: '3 2 3 4',
      why: '这是冒泡排序的前两趟。第一趟把 5 放在下标 4，第二趟把 4 放在下标 3。每趟打印的是下标 0 和 3 上的值。',
      trace: [['i','j 的范围','本趟结束时的数组','输出'],['0','0～3','3 4 1 2 5','3 2'],['1','0～2','3 1 2 4 5','3 4']]
    },
    {
      id: 'array3', kind: '数组、循环和函数', title: '读懂参数和累加条件',
      question: '先用一句话概括 f 的功能，再写出两次调用得到的结果。',
      code: `int f(int a[], int n, int x)
{
    int i, s = 0;
    for (i = 0; i < n; i++)
        if (a[i] > x)
            s += a[i];
    return s;
}

int main(void)
{
    int a[] = {2, 5, 3, 5, 8, 1};
    int p = f(a, 4, 3);
    int q = f(a, 6, 5);
    printf("%d %d", p, q);
    return 0;
}`,
      out: '10 8',
      why: 'f 对数组前 n 个元素中严格大于 x 的元素求和。第一次只看前四项，第二次从 s = 0 重新开始，两个等于 5 的数都跳过。',
      trace: [['调用','参与判断的元素','累加项','返回值'],['f(a,4,3)','2 5 3 5','5 + 5','10'],['f(a,6,5)','2 5 3 5 8 1','8','8']]
    }
  ];
  const tasks = new Map();
  for (const [kind, group] of [['fill',fill], ['read',read]]) {
    for (const q of group) {
      q.group = kind;
      q.key = 'x-' + kind + '-' + q.id;
      tasks.set(q.key, q);
    }
  }
  return { programGroups, fillGroups, programTests, fee, fill, read, tasks };
})();
