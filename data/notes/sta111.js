// STA 111 — Descriptive Statistics: study notes, one entry per topic.
// Topic names must match the question bank (data/questions/sta111.js) so "Practise this topic" works.
// Notes are Markdown. Inline maths goes inside \( ... \), display maths inside $$ ... $$.
// Boxes: > [!DEF], [!KEY], [!EXAMPLE], [!TIP], [!MISTAKE], [!EXAM], [!ANSWERS] followed by an optional title.
// String.raw keeps the backslashes in the maths exactly as written.
(() => {
  window.NOTES = window.NOTES || {};
  window.NOTES.sta111 = [
    {
      topic: "Measures of central tendency",
      body: String.raw`
## What this topic is about

Imagine your class of 40 students has just written a STA 111 test. Your lecturer can't read out 40 scores and expect anyone to understand them. So instead, they give **one number that represents the whole class**: "the average score was 58".

That single number is a **measure of central tendency**: a value that sits at the "centre" of a set of data and represents all of it.

> [!DEF] Measure of central tendency
> A single value that describes the centre, or typical value, of a set of data. The three main ones are the **mean**, the **median** and the **mode**.

By the end of this topic you should be able to:

1. Calculate the mean, median and mode for **raw data** (a plain list of numbers).
2. Calculate them for **grouped data** (a frequency table with classes such as 10–19, 20–29).
3. Use the weighted, geometric and harmonic means, and know when each is used.
4. Choose the right measure for a situation, and explain why.

## 1. The arithmetic mean

The **arithmetic mean** (usually just called "the mean" or "the average") is the sum of all the values divided by how many values there are. We write it as \(\bar{x}\), read "x-bar".

$$\bar{x} = \frac{\sum x}{n}$$

Here \(\sum x\) means "add up all the values of \(x\)", and \(n\) is the number of values.

> [!EXAMPLE] Mean of raw data
> Five students scored 12, 15, 9, 18 and 16 in a quiz. Find the mean score.
>
> **Step 1.** Add the scores: \(12 + 15 + 9 + 18 + 16 = 70\).
>
> **Step 2.** Count them: \(n = 5\).
>
> **Step 3.** Divide: \(\bar{x} = \frac{70}{5} = 14\).
>
> The mean score is **14**.

### Mean from a frequency table

When the same value appears many times, we use a **frequency table**. Each value \(x\) comes with its frequency \(f\) (how many times it appears). Instead of adding every value one by one, multiply each value by its frequency:

$$\bar{x} = \frac{\sum fx}{\sum f}$$

> [!EXAMPLE] Mean from a frequency table
> A survey asked 20 students how many siblings they have.
>
> | Siblings \(x\) | Students \(f\) | \(fx\) |
> |---|---|---|
> | 0 | 2 | 0 |
> | 1 | 5 | 5 |
> | 2 | 7 | 14 |
> | 3 | 4 | 12 |
> | 4 | 2 | 8 |
> | **Total** | **20** | **39** |
>
> $$\bar{x} = \frac{\sum fx}{\sum f} = \frac{39}{20} = 1.95$$
>
> On average, a student has **1.95 siblings**. (The mean doesn't have to be a whole number, even when the data is.)

> [!MISTAKE] Dividing by the wrong total
> In a frequency table, divide by \(\sum f\) (the total number of students, 20), **not** by the number of rows (5). Dividing by 5 gives 7.8 siblings, which is clearly wrong.

### Mean of grouped data

Sometimes data is grouped into **classes**, for example scores of 40–49. We no longer know each exact score, so we use the **class mark** (the midpoint of each class) to stand for every value in that class:

$$\text{class mark } x = \frac{\text{lower class limit} + \text{upper class limit}}{2}$$

Then the formula is the same as before: \(\bar{x} = \frac{\sum fx}{\sum f}\).

> [!EXAMPLE] Mean of grouped data
> The STA 111 test scores of 50 students are shown below. Find the mean score.
>
> | Score | \(f\) | Class mark \(x\) | \(fx\) |
> |---|---|---|---|
> | 20–29 | 4 | 24.5 | 98 |
> | 30–39 | 8 | 34.5 | 276 |
> | 40–49 | 14 | 44.5 | 623 |
> | 50–59 | 12 | 54.5 | 654 |
> | 60–69 | 8 | 64.5 | 516 |
> | 70–79 | 4 | 74.5 | 298 |
> | **Total** | **50** | | **2465** |
>
> $$\bar{x} = \frac{2465}{50} = 49.3$$
>
> The mean score is **49.3**. Because we used class marks instead of the real scores, this is an **estimate** of the true mean.

### The assumed mean (coding) method

With big numbers, \(fx\) gets large and calculation errors creep in. The **assumed mean method** keeps the numbers small:

1. Pick an **assumed mean** \(A\). Choose a class mark near the middle of the table.
2. For each class, find the **deviation** \(d = x - A\).
3. Use the formula:

$$\bar{x} = A + \frac{\sum fd}{\sum f}$$

> [!EXAMPLE] Same data, assumed mean method
> Take \(A = 44.5\) (the class mark of 40–49).
>
> | Score | \(f\) | \(x\) | \(d = x - 44.5\) | \(fd\) |
> |---|---|---|---|---|
> | 20–29 | 4 | 24.5 | −20 | −80 |
> | 30–39 | 8 | 34.5 | −10 | −80 |
> | 40–49 | 14 | 44.5 | 0 | 0 |
> | 50–59 | 12 | 54.5 | 10 | 120 |
> | 60–69 | 8 | 64.5 | 20 | 160 |
> | 70–79 | 4 | 74.5 | 30 | 120 |
> | **Total** | **50** | | | **240** |
>
> $$\bar{x} = 44.5 + \frac{240}{50} = 44.5 + 4.8 = 49.3$$
>
> Same answer as before, with much smaller numbers.

> [!TIP] Make it even easier
> When every class has the same width \(c\) (here \(c = 10\)), divide the deviations by \(c\) to get \(u = \frac{x - A}{c}\), giving \(-2, -1, 0, 1, 2, 3\). Then
> $$\bar{x} = A + c \cdot \frac{\sum fu}{\sum f}$$
> Check: \(\sum fu = 24\), so \(\bar{x} = 44.5 + 10 \times \frac{24}{50} = 49.3\).

### Properties of the mean

- It uses **every value** in the data, so it represents all of it.
- It is **affected by extreme values (outliers)**. If one student scored 100 while everyone else scored around 10, the mean is pulled up a lot.
- The deviations from the mean always add up to zero: \(\sum (x - \bar{x}) = 0\).
- If you know the mean and \(n\), you know the total: \(\sum x = n\bar{x}\). This is very useful in exams.

> [!EXAMPLE] Using the total
> The mean of five numbers is 12. Four of them are 10, 14, 8 and 15. Find the fifth number.
>
> Total of all five \(= 5 \times 12 = 60\). The four known numbers add up to \(47\). So the fifth number is \(60 - 47 = 13\).

## 2. The weighted mean

Sometimes some values count more than others. Your **CGPA** is the best example: a 3-unit course affects your result more than a 1-unit course. Each value \(x\) gets a **weight** \(w\):

$$\bar{x}_w = \frac{\sum wx}{\sum w}$$

> [!EXAMPLE] Calculating a GPA
> A student's first-semester results (on a 5-point scale) are:
>
> | Course | Units \(w\) | Grade point \(x\) | \(wx\) |
> |---|---|---|---|
> | MTH 101 | 3 | 5 (A) | 15 |
> | STA 111 | 3 | 4 (B) | 12 |
> | COS 101 | 3 | 3 (C) | 9 |
> | GST 111 | 2 | 4 (B) | 8 |
> | PHY 107 | 1 | 5 (A) | 5 |
> | **Total** | **12** | | **49** |
>
> $$\text{GPA} = \frac{49}{12} \approx 4.08$$
>
> A plain average of the grade points would give \(\frac{21}{5} = 4.2\), which ignores that the 3-unit courses matter more.

## 3. The median

The **median** is the **middle value** when the data is arranged in order. Half the values are below it and half are above it.

### Median of raw data

1. Arrange the values from smallest to largest.
2. If \(n\) is **odd**, the median is the value in position \(\frac{n + 1}{2}\).
3. If \(n\) is **even**, the median is the mean of the two middle values.

> [!EXAMPLE] Odd and even numbers of values
> **Odd:** 7, 3, 9, 1, 5. In order: 1, 3, 5, 7, 9. There are 5 values, so the median is in position \(\frac{5+1}{2} = 3\). The median is **5**.
>
> **Even:** 8, 2, 6, 4. In order: 2, 4, 6, 8. The middle two are 4 and 6, so the median is \(\frac{4 + 6}{2} = \) **5**.

> [!MISTAKE] Forgetting to sort
> The median of 7, 3, 9, 1, 5 is **not** 9 just because 9 is written in the middle. Always arrange the data in order first.

### Median of grouped data

For grouped data we can't see the middle value, so we estimate it in three steps:

1. Find the **median position**: \(\frac{N}{2}\), where \(N = \sum f\).
2. Use **cumulative frequencies** (running totals) to find the **median class**: the first class whose cumulative frequency reaches \(\frac{N}{2}\).
3. Use the formula:

$$\text{Median} = L + \left(\frac{\frac{N}{2} - F}{f_m}\right) \times c$$

where:

- \(L\) = lower **class boundary** of the median class
- \(F\) = cumulative frequency of the class **before** the median class
- \(f_m\) = frequency of the median class
- \(c\) = class width

> [!EXAMPLE] Median of the STA 111 scores
> Using the same 50 students:
>
> | Score | \(f\) | Cumulative frequency |
> |---|---|---|
> | 20–29 | 4 | 4 |
> | 30–39 | 8 | 12 |
> | 40–49 | 14 | 26 |
> | 50–59 | 12 | 38 |
> | 60–69 | 8 | 46 |
> | 70–79 | 4 | 50 |
>
> **Step 1.** \(\frac{N}{2} = \frac{50}{2} = 25\).
>
> **Step 2.** The cumulative frequency first reaches 25 in the class **40–49** (it goes 12, then 26). So 40–49 is the median class.
>
> **Step 3.** \(L = 39.5\), \(F = 12\), \(f_m = 14\), \(c = 10\).
>
> $$\text{Median} = 39.5 + \left(\frac{25 - 12}{14}\right) \times 10 = 39.5 + 9.29 = 48.79$$
>
> The median score is about **48.8**.

> [!MISTAKE] Using the class limit instead of the boundary
> For the class 40–49, \(L\) is the **lower class boundary**, 39.5, not 40. Scores are whole numbers, so the class really runs from 39.5 to 49.5. Using 40 makes every answer 0.5 too big, and CBT options are often designed to catch exactly this.

### Properties of the median

- It is **not affected by extreme values**, which makes it the best measure for skewed data such as salaries or house rents.
- It can be found even when the classes at the ends are open (for example "70 and above").
- It does not use the actual size of every value, only their order.

## 4. The mode

The **mode** is the value that occurs **most often**.

> [!EXAMPLE] Finding the mode
> - 2, 3, 3, 5, 7, 3, 5: the mode is **3** (it appears three times).
> - 1, 2, 2, 4, 4, 6: the modes are **2 and 4**. The data is **bimodal**.
> - 1, 3, 5, 7: every value appears once, so there is **no mode**.

The mode is the only measure that works for **non-numerical data**. If 15 students prefer Python, 9 prefer Java and 6 prefer C++, the modal language is Python. You cannot find the "mean language".

### Mode of grouped data

The class with the highest frequency is the **modal class**. To estimate the mode inside it:

$$\text{Mode} = L + \left(\frac{\Delta_1}{\Delta_1 + \Delta_2}\right) \times c$$

where:

- \(L\) = lower class boundary of the modal class
- \(\Delta_1\) = modal class frequency **minus** the frequency of the class **before** it
- \(\Delta_2\) = modal class frequency **minus** the frequency of the class **after** it
- \(c\) = class width

> [!EXAMPLE] Mode of the STA 111 scores
> The highest frequency is 14, so the modal class is **40–49**.
>
> \(L = 39.5\), \(\Delta_1 = 14 - 8 = 6\), \(\Delta_2 = 14 - 12 = 2\), \(c = 10\).
>
> $$\text{Mode} = 39.5 + \left(\frac{6}{6 + 2}\right) \times 10 = 39.5 + 7.5 = 47$$
>
> The modal score is **47**.

## 5. Geometric and harmonic means

These two are used less often, but they come up in exams, and each has a clear job.

### Geometric mean (GM)

The GM is the \(n\)th root of the product of \(n\) values. It is the right average for **growth rates, ratios and percentages** that multiply together.

$$GM = \sqrt[n]{x_1 \times x_2 \times \cdots \times x_n}$$

> [!EXAMPLE] Geometric mean
> - GM of 2 and 8: \(\sqrt{2 \times 8} = \sqrt{16} = \) **4**.
> - GM of 2, 4 and 8: \(\sqrt[3]{2 \times 4 \times 8} = \sqrt[3]{64} = \) **4**.

For many values, use logarithms: \(\log GM = \frac{\sum \log x}{n}\). The GM only works when every value is positive.

### Harmonic mean (HM)

The HM is the right average for **rates**, such as speed (km per hour) or price per item.

$$HM = \frac{n}{\sum \frac{1}{x}}$$

> [!EXAMPLE] Average speed
> A bus travels from Kaduna to Zaria at 60 km/h and returns on the same road at 40 km/h. What is the average speed for the whole journey?
>
> $$HM = \frac{2}{\frac{1}{60} + \frac{1}{40}} = \frac{2}{\frac{2 + 3}{120}} = \frac{240}{5} = 48 \text{ km/h}$$
>
> Not 50 km/h. The bus spends **more time** on the slow return trip, so the slow speed counts for more.

> [!KEY] AM, GM and HM always come in the same order
> For any set of positive numbers that are not all equal:
> $$AM > GM > HM$$
> For 2 and 8: \(AM = 5\), \(GM = 4\), \(HM = \frac{2}{\frac{1}{2} + \frac{1}{8}} = 3.2\). If all the values are equal, the three means are equal too.

## 6. Mean, median and mode together

### The empirical relationship

For data that is only **moderately skewed**, Karl Pearson found that the three measures are roughly linked:

$$\text{Mean} - \text{Mode} \approx 3(\text{Mean} - \text{Median})$$

This can be rearranged to: \(\text{Mode} \approx 3\,\text{Median} - 2\,\text{Mean}\).

> [!EXAMPLE] Using the empirical relationship
> For a distribution, the mean is 45 and the median is 43. Estimate the mode.
>
> $$\text{Mode} \approx 3(43) - 2(45) = 129 - 90 = 39$$

### Shape of the data

| Shape | What it looks like | Order of the measures |
|---|---|---|
| Symmetrical | Both sides balance, like a bell | Mean = Median = Mode |
| Positively skewed | Long tail to the **right** (a few very high values) | Mode < Median < Mean |
| Negatively skewed | Long tail to the **left** (a few very low values) | Mean < Median < Mode |

> [!TIP] How to remember the skew order
> The **mean is pulled towards the tail**. With a few very high salaries (tail on the right), the mean is the highest of the three. The median sits in between, and the mode stays at the peak.

### Which measure should you use?

| Situation | Best measure | Why |
|---|---|---|
| Data without extreme values (e.g. test scores) | Mean | Uses every value |
| Data with extreme values (e.g. salaries, rents) | Median | Not pulled by outliers |
| Most common size, choice or category (e.g. shoe size, favourite course) | Mode | Works for categories |
| Growth rates or percentage changes | Geometric mean | Rates multiply |
| Average speeds or prices per unit | Harmonic mean | Rates over equal distances or amounts |

> [!EXAM] What examiners like to ask
> - **Calculations** of the mean, median and mode from raw data and from grouped frequency tables.
> - **"Which measure is most affected by extreme values?"** The mean.
> - **"Which measure can be used for qualitative (non-numerical) data?"** The mode.
> - **Finding a missing value** from a given mean, using \(\sum x = n\bar{x}\).
> - **The empirical relationship** to find one measure from the other two.
> - **Class boundaries** in the median and mode formulas. Watch out for options that are 0.5 off.

## Summary

- **Mean:** \(\bar{x} = \frac{\sum fx}{\sum f}\). Uses all the data, but is affected by outliers.
- **Median:** the middle value. For grouped data, \(L + \left(\frac{N/2 - F}{f_m}\right)c\). Not affected by outliers.
- **Mode:** the most frequent value. For grouped data, \(L + \left(\frac{\Delta_1}{\Delta_1 + \Delta_2}\right)c\). Works for categories.
- **Weighted mean:** \(\frac{\sum wx}{\sum w}\), as in your GPA.
- **GM** for growth rates, **HM** for average speeds, and \(AM > GM > HM\).
- **Empirical relationship:** Mean − Mode ≈ 3(Mean − Median).
- **Positive skew:** Mode < Median < Mean. **Negative skew:** the reverse.

## Check yourself

1. Find the mean of 4, 7, 7, 10 and 12.
2. Find the median of 15, 3, 8, 21, 10 and 6.
3. The mean of 8 numbers is 15. When one number is removed, the mean of the remaining 7 is 14. What number was removed?
4. A car travels to a town at 30 km/h and returns on the same road at 60 km/h. Find its average speed.
5. In a moderately skewed distribution, the mode is 30 and the median is 34. Estimate the mean.

> [!ANSWERS] Show answers
> 1. \(\frac{4 + 7 + 7 + 10 + 12}{5} = \frac{40}{5} = 8\)
> 2. In order: 3, 6, 8, 10, 15, 21. The middle two are 8 and 10, so the median is \(\frac{8 + 10}{2} = 9\).
> 3. Total of 8 numbers \(= 8 \times 15 = 120\). Total of 7 numbers \(= 7 \times 14 = 98\). The removed number is \(120 - 98 = 22\).
> 4. \(HM = \frac{2}{\frac{1}{30} + \frac{1}{60}} = \frac{2}{\frac{3}{60}} = 40\) km/h.
> 5. Mode \(\approx\) 3 Median − 2 Mean, so \(30 = 3(34) - 2\,\text{Mean}\), giving \(2\,\text{Mean} = 72\) and Mean \(\approx 36\).
`,
    },
  ];
})();
