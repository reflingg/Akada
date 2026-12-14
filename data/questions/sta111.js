// STA 111 — Descriptive Statistics: question bank.
// Grouped by topic from the course outline. Format is explained in data/courses.js.
(() => {
  const topic = (name, qs) => qs.map((q) => ({ topic: name, ...q }));

  window.QUESTION_BANK = window.QUESTION_BANK || {};
  window.QUESTION_BANK.sta111 = [
    ...topic("Introduction to statistics", [
      {
        q: "Statistics is best described as the science of:",
        options: [
          "Collecting, organising, presenting, analysing and interpreting data",
          "Solving algebraic equations",
          "Counting large numbers quickly",
          "Storing data on computers",
        ],
        answer: 0,
      },
      {
        q: "The branch of statistics that summarises and describes the main features of a set of data is:",
        options: ["Inferential statistics", "Descriptive statistics", "Mathematical statistics", "Bayesian statistics"],
        answer: 1,
        explanation: "Descriptive statistics summarises data (tables, charts, averages). Inferential statistics draws conclusions about a population from a sample.",
      },
      {
        q: "A numerical characteristic of a population, such as the population mean, is called a:",
        options: ["Statistic", "Variable", "Parameter", "Sample"],
        answer: 2,
        explanation: "Parameter → population. Statistic → sample.",
      },
      {
        q: "A numerical measure calculated from a sample is called a:",
        options: ["Parameter", "Statistic", "Census", "Constant"],
        answer: 1,
      },
      {
        q: "The entire group of individuals or items about which information is required is called the:",
        options: ["Sample", "Population", "Variable", "Frame"],
        answer: 1,
      },
    ]),

    ...topic("Statistical data", [
      {
        q: "Data collected by the investigator for the first time, for a specific purpose, are called:",
        options: ["Secondary data", "Primary data", "Grouped data", "Derived data"],
        answer: 1,
      },
      {
        q: "Data obtained from published sources, such as National Bureau of Statistics reports, are:",
        options: ["Primary data", "Secondary data", "Experimental data", "Raw data"],
        answer: 1,
        explanation: "Secondary data were collected by someone else, for another purpose.",
      },
      {
        q: "Which of the following is a qualitative variable?",
        options: ["Height", "Weight", "Number of children", "Blood group"],
        answer: 3,
        explanation: "Blood group is a category (A, B, AB, O), not a measured quantity.",
      },
      {
        q: "The number of students in a class is an example of a:",
        options: ["Continuous variable", "Discrete variable", "Qualitative variable", "Nominal variable"],
        answer: 1,
        explanation: "It can only take whole-number values (counted, not measured).",
      },
      {
        q: "The height of students is an example of a:",
        options: ["Discrete variable", "Continuous variable", "Nominal variable", "Ordinal variable"],
        answer: 1,
        explanation: "Height is measured and can take any value within a range.",
      },
      {
        q: "A method of data collection in which a list of questions is given to respondents to answer by themselves is the:",
        options: ["Personal interview", "Direct observation", "Questionnaire", "Experiment"],
        answer: 2,
      },
      {
        q: "Positions in a race (1st, 2nd, 3rd) are measured on which scale?",
        options: ["Nominal", "Ordinal", "Interval", "Ratio"],
        answer: 1,
        explanation: "Ordinal data can be ranked, but the gaps between ranks are not equal.",
      },
      {
        q: "Temperature in degrees Celsius is measured on which scale?",
        options: ["Nominal", "Ordinal", "Interval", "Ratio"],
        answer: 2,
        explanation: "Differences are meaningful, but 0 °C is not a true zero (it doesn't mean \"no temperature\"), so it is interval, not ratio.",
      },
    ]),

    ...topic("Presentation of data", [
      {
        q: "A circle divided into sectors whose angles are proportional to the values they represent is a:",
        options: ["Bar chart", "Histogram", "Pie chart", "Ogive"],
        answer: 2,
      },
      {
        q: "In a class of 120 students, 40 prefer football. What angle represents football on a pie chart?",
        options: ["40°", "90°", "120°", "160°"],
        answer: 2,
        explanation: "\\(\\frac{40}{120} \\times 360^\\circ = 120^\\circ\\).",
      },
      {
        q: "In a pie chart, a category that makes up 25% of the total is represented by an angle of:",
        options: ["25°", "45°", "90°", "100°"],
        answer: 2,
        explanation: "\\(0.25 \\times 360^\\circ = 90^\\circ\\).",
      },
      {
        q: "A frequency polygon is drawn by plotting frequencies against:",
        options: ["Upper class limits", "Class midpoints", "Cumulative frequencies", "Lower class boundaries"],
        answer: 1,
        explanation: "Plot each frequency at its class midpoint (class mark) and join the points with straight lines.",
      },
      {
        q: "The graph of a cumulative frequency distribution is called a(n):",
        options: ["Histogram", "Ogive", "Pictogram", "Scatter diagram"],
        answer: 1,
      },
      {
        q: "In a histogram, the area of each rectangle is proportional to the:",
        options: ["Class width", "Class midpoint", "Class frequency", "Cumulative frequency"],
        answer: 2,
        explanation: "Area represents frequency. When all classes have equal widths, the heights are also proportional to the frequencies.",
      },
    ]),

    ...topic("Frequency distribution", [
      {
        q: "For whole-number data, what are the class boundaries of the class 10 – 19?",
        options: ["10 – 19", "9.5 – 19.5", "10.5 – 19.5", "9 – 20"],
        answer: 1,
        explanation: "Subtract 0.5 from the lower limit and add 0.5 to the upper limit.",
      },
      {
        q: "What is the class mark (midpoint) of the class 20 – 29?",
        options: ["24", "24.5", "25", "9"],
        answer: 1,
        explanation: "\\(\\frac{20 + 29}{2} = 24.5\\).",
      },
      {
        q: "A frequency table has the classes 10 – 19, 20 – 29, 30 – 39. What is the class width?",
        options: ["9", "9.5", "10", "19"],
        answer: 2,
        explanation: "Class width = difference between consecutive class boundaries: 19.5 − 9.5 = 10.",
      },
      {
        q: "Four classes have frequencies 3, 5, 8 and 4. What is the cumulative frequency of the third class?",
        options: ["8", "13", "16", "20"],
        answer: 2,
        explanation: "3 + 5 + 8 = 16.",
      },
      {
        q: "A class has a frequency of 8 in a distribution with a total frequency of 40. What is its relative frequency?",
        options: ["0.08", "0.2", "5", "0.32"],
        answer: 1,
        explanation: "Relative frequency = \\(\\frac{8}{40} = 0.2\\).",
      },
    ]),

    ...topic("Measures of central tendency", [
      {
        q: "Find the mean of 2, 4, 6, 8, 10.",
        options: ["5", "6", "7", "30"],
        answer: 1,
        explanation: "Mean = (2 + 4 + 6 + 8 + 10) ÷ 5 = 30 ÷ 5 = 6.",
      },
      {
        q: "Find the median of 3, 7, 1, 9, 5.",
        options: ["1", "3", "5", "7"],
        answer: 2,
        explanation: "Arrange in order: 1, 3, 5, 7, 9. The middle value is 5.",
      },
      {
        q: "Find the median of 4, 8, 2, 6.",
        options: ["4", "5", "6", "7"],
        answer: 1,
        explanation: "In order: 2, 4, 6, 8. With an even number of values, the median is the mean of the two middle values: \\(\\frac{4 + 6}{2} = 5\\).",
      },
      {
        q: "Find the mode of 2, 3, 3, 5, 7, 3, 5.",
        options: ["2", "3", "5", "7"],
        answer: 1,
        explanation: "3 appears most often (three times).",
      },
      {
        q: "The values 1, 2, 3 occur with frequencies 2, 3, 5 respectively. Find the mean.",
        options: ["2", "2.3", "2.5", "3.3"],
        answer: 1,
        explanation: "\\(\\bar{x} = \\frac{\\sum fx}{\\sum f} = \\frac{2 + 6 + 15}{10} = \\frac{23}{10} = 2.3\\).",
      },
      {
        q: "The mean of five numbers is 12. Four of the numbers are 10, 14, 8 and 15. Find the fifth number.",
        options: ["11", "12", "13", "15"],
        answer: 2,
        explanation: "Total = 5 × 12 = 60. Sum of the four = 47, so the fifth = 60 − 47 = 13.",
      },
      {
        q: "Which measure of central tendency is most affected by extreme values?",
        options: ["Mean", "Median", "Mode", "They are equally affected"],
        answer: 0,
        explanation: "Every value is used to calculate the mean, so one very large or small value pulls it strongly.",
      },
      {
        q: "Find the geometric mean of 2 and 8.",
        options: ["4", "5", "6", "16"],
        answer: 0,
        explanation: "\\(GM = \\sqrt{2 \\times 8} = \\sqrt{16} = 4\\).",
      },
    ]),

    ...topic("Measures of dispersion", [
      {
        q: "Find the range of 12, 5, 20, 8.",
        options: ["8", "12", "15", "20"],
        answer: 2,
        explanation: "Range = highest − lowest = 20 − 5 = 15.",
      },
      {
        q: "Which of these is a measure of dispersion?",
        options: ["Mean", "Median", "Mode", "Standard deviation"],
        answer: 3,
        explanation: "Standard deviation measures how spread out the data is. The others are measures of central tendency.",
      },
      {
        q: "Find the population variance of 2, 4, 6, 8, 10.",
        options: ["6", "8", "10", "40"],
        answer: 1,
        explanation: "Mean = 6. Squared deviations: 16, 4, 0, 4, 16, which sum to 40. Population variance = \\(\\frac{40}{5} = 8\\). (The sample variance would be \\(\\frac{40}{4} = 10\\).)",
      },
      {
        q: "If the variance of a set of data is 16, what is its standard deviation?",
        options: ["4", "8", "32", "256"],
        answer: 0,
        explanation: "Standard deviation = \\(\\sqrt{\\text{variance}} = \\sqrt{16} = 4\\).",
      },
      {
        q: "Find the mean deviation about the mean of 2, 4, 6, 8, 10.",
        options: ["2", "2.4", "3", "6"],
        answer: 1,
        explanation: "Mean = 6. Absolute deviations: 4, 2, 0, 2, 4, which sum to 12. Mean deviation = \\(\\frac{12}{5} = 2.4\\).",
      },
      {
        q: "A distribution has mean 50 and standard deviation 5. Find the coefficient of variation.",
        options: ["5%", "10%", "25%", "250%"],
        answer: 1,
        explanation: "\\(CV = \\frac{\\sigma}{\\bar{x}} \\times 100\\% = \\frac{5}{50} \\times 100\\% = 10\\%\\).",
      },
      {
        q: "If \\(Q_1 = 20\\) and \\(Q_3 = 36\\), find the quartile deviation (semi-interquartile range).",
        options: ["8", "16", "28", "56"],
        answer: 0,
        explanation: "\\(QD = \\frac{Q_3 - Q_1}{2} = \\frac{36 - 20}{2} = 8\\).",
      },
    ]),

    ...topic("Skewness and kurtosis", [
      {
        q: "A distribution with a longer tail to the right is said to be:",
        options: ["Negatively skewed", "Positively skewed", "Symmetrical", "Mesokurtic"],
        answer: 1,
      },
      {
        q: "In a positively skewed distribution, which relationship usually holds?",
        options: ["Mean = Median = Mode", "Mean < Median < Mode", "Mean > Median > Mode", "Mode > Mean > Median"],
        answer: 2,
        explanation: "The long right tail pulls the mean upward the most, then the median. The mode stays at the peak.",
      },
      {
        q: "A distribution has mean 60, mode 54 and standard deviation 12. Find Pearson's coefficient of skewness.",
        options: ["0.25", "0.5", "1.5", "2"],
        answer: 1,
        explanation: "\\(Sk = \\frac{\\text{Mean} - \\text{Mode}}{\\sigma} = \\frac{60 - 54}{12} = 0.5\\).",
      },
      {
        q: "A distribution has mean 50, median 48 and standard deviation 4. Find Pearson's second coefficient of skewness.",
        options: ["0.5", "1", "1.5", "6"],
        answer: 2,
        explanation: "\\(Sk = \\frac{3(\\text{Mean} - \\text{Median})}{\\sigma} = \\frac{3(50 - 48)}{4} = 1.5\\).",
      },
      {
        q: "For a moderately skewed distribution, the mean is 20 and the median is 18. Estimate the mode.",
        options: ["14", "16", "19", "22"],
        answer: 0,
        explanation: "Empirical relationship: Mode = 3 Median − 2 Mean = 54 − 40 = 14.",
      },
      {
        q: "A distribution that is more sharply peaked than the normal distribution is described as:",
        options: ["Platykurtic", "Mesokurtic", "Leptokurtic", "Symmetrical"],
        answer: 2,
        explanation: "Leptokurtic = more peaked. Platykurtic = flatter. Mesokurtic = same as normal.",
      },
      {
        q: "The coefficient of kurtosis \\(\\beta_2\\) of a normal distribution is:",
        options: ["0", "1", "3", "4"],
        answer: 2,
        explanation: "\\(\\beta_2 = 3\\) for a normal distribution, so its excess kurtosis \\(\\beta_2 - 3\\) is 0.",
      },
    ]),

    ...topic("Errors and approximations", [
      {
        q: "Round 3.14159 to 3 decimal places.",
        options: ["3.141", "3.142", "3.14", "3.1416"],
        answer: 1,
        explanation: "The 4th decimal digit is 5, so round the 3rd digit up: 3.142.",
      },
      {
        q: "Write 0.004567 correct to 2 significant figures.",
        options: ["0.00", "0.0045", "0.0046", "0.0050"],
        answer: 2,
        explanation: "Leading zeros are not significant. The first two significant figures are 4 and 5; the next digit (6) rounds the 5 up to 6.",
      },
      {
        q: "The true value of a quantity is 50, but it is recorded as 48. What is the absolute error?",
        options: ["2", "0.04", "4%", "98"],
        answer: 0,
        explanation: "Absolute error = |true value − recorded value| = |50 − 48| = 2.",
      },
      {
        q: "A length of 10 cm is measured as 9.8 cm. Find the percentage error.",
        options: ["0.2%", "2%", "2.04%", "20%"],
        answer: 1,
        explanation: "\\(\\frac{|10 - 9.8|}{10} \\times 100\\% = \\frac{0.2}{10} \\times 100\\% = 2\\%\\).",
      },
      {
        q: "A length is given as 12 cm, correct to the nearest centimetre. What is the maximum possible absolute error?",
        options: ["0.05 cm", "0.5 cm", "1 cm", "0.1 cm"],
        answer: 1,
        explanation: "The true length lies between 11.5 cm and 12.5 cm, so the maximum error is half the unit: 0.5 cm.",
      },
      {
        q: "The error that arises because a sample, rather than the whole population, is studied is called:",
        options: ["Rounding error", "Sampling error", "Measurement error", "Recording error"],
        answer: 1,
      },
    ]),

    ...topic("Probability distributions", [
      {
        q: "If \\(P(A) = 0.3\\), find \\(P(A')\\), the probability that A does not occur.",
        options: ["0.3", "0.6", "0.7", "1.3"],
        answer: 2,
        explanation: "\\(P(A') = 1 - P(A) = 1 - 0.3 = 0.7\\).",
      },
      {
        q: "A and B are independent events with \\(P(A) = 0.5\\) and \\(P(B) = 0.4\\). Find \\(P(A \\cap B)\\).",
        options: ["0.1", "0.2", "0.9", "0.45"],
        answer: 1,
        explanation: "For independent events, \\(P(A \\cap B) = P(A) \\times P(B) = 0.5 \\times 0.4 = 0.2\\).",
      },
      {
        q: "A fair coin is tossed 3 times. What is the probability of getting exactly 2 heads?",
        options: ["\\(\\frac{1}{8}\\)", "\\(\\frac{1}{4}\\)", "\\(\\frac{3}{8}\\)", "\\(\\frac{1}{2}\\)"],
        answer: 2,
        explanation: "Binomial: \\(P(X = 2) = \\binom{3}{2}\\left(\\frac{1}{2}\\right)^2\\left(\\frac{1}{2}\\right)^1 = 3 \\times \\frac{1}{8} = \\frac{3}{8}\\).",
      },
      {
        q: "Find the mean of a binomial distribution with \\(n = 20\\) and \\(p = 0.3\\).",
        options: ["0.3", "4.2", "6", "14"],
        answer: 2,
        explanation: "Mean = \\(np = 20 \\times 0.3 = 6\\).",
      },
      {
        q: "Find the variance of a binomial distribution with \\(n = 20\\) and \\(p = 0.3\\).",
        options: ["6", "4.2", "2.05", "14"],
        answer: 1,
        explanation: "Variance = \\(npq = 20 \\times 0.3 \\times 0.7 = 4.2\\).",
      },
      {
        q: "The standard normal distribution has mean and standard deviation:",
        options: ["0 and 0", "1 and 0", "0 and 1", "1 and 1"],
        answer: 2,
      },
      {
        q: "A normal distribution has mean 50 and standard deviation 10. Find the z-score of 65.",
        options: ["0.65", "1.5", "6.5", "15"],
        answer: 1,
        explanation: "\\(z = \\frac{x - \\mu}{\\sigma} = \\frac{65 - 50}{10} = 1.5\\).",
      },
      {
        q: "Approximately what percentage of a normal distribution lies within one standard deviation of the mean?",
        options: ["50%", "68%", "95%", "99.7%"],
        answer: 1,
        explanation: "The empirical rule: about 68% within ±1σ, 95% within ±2σ and 99.7% within ±3σ.",
      },
      {
        q: "How many degrees of freedom does a chi-square test on a 3 × 4 contingency table have?",
        options: ["6", "7", "11", "12"],
        answer: 0,
        explanation: "df = (rows − 1)(columns − 1) = (3 − 1)(4 − 1) = 6.",
      },
      {
        q: "Which of the following is true of the chi-square distribution?",
        options: [
          "It is always symmetrical",
          "It takes only non-negative values",
          "Its mean is always 0",
          "It does not depend on degrees of freedom",
        ],
        answer: 1,
        explanation: "\\(\\chi^2\\) is a sum of squares, so it can never be negative. It is skewed to the right, and its shape depends on the degrees of freedom.",
      },
    ]),

    ...topic("Hypothesis testing and confidence intervals", [
      {
        q: "A Type I error is committed when we:",
        options: [
          "Reject a true null hypothesis",
          "Accept a false null hypothesis",
          "Reject a false null hypothesis",
          "Accept a true null hypothesis",
        ],
        answer: 0,
      },
      {
        q: "A Type II error is committed when we:",
        options: [
          "Reject a true null hypothesis",
          "Fail to reject a false null hypothesis",
          "Reject a false null hypothesis",
          "Use the wrong test statistic",
        ],
        answer: 1,
      },
      {
        q: "The level of significance \\(\\alpha\\) is the probability of committing a:",
        options: ["Type I error", "Type II error", "Sampling error", "Rounding error"],
        answer: 0,
      },
      {
        q: "What are the critical values of z for a two-tailed test at the 5% level of significance?",
        options: ["±1.645", "±1.96", "±2.33", "±2.58"],
        answer: 1,
        explanation: "2.5% in each tail gives \\(z = \\pm 1.96\\). (±1.645 is for a one-tailed 5% test or a two-tailed 10% test.)",
      },
      {
        q: "A population has standard deviation 12. Find the standard error of the mean for samples of size 36.",
        options: ["0.33", "2", "3", "6"],
        answer: 1,
        explanation: "\\(SE = \\frac{\\sigma}{\\sqrt{n}} = \\frac{12}{\\sqrt{36}} = \\frac{12}{6} = 2\\).",
      },
      {
        q: "A sample of 100 has mean 50. The population standard deviation is 10. Find the 95% confidence interval for the population mean.",
        options: ["(49, 51)", "(48.04, 51.96)", "(40, 60)", "(30.4, 69.6)"],
        answer: 1,
        explanation: "\\(SE = \\frac{10}{\\sqrt{100}} = 1\\). CI = \\(50 \\pm 1.96 \\times 1 = (48.04, 51.96)\\).",
      },
      {
        q: "To test \\(H_0: \\mu = 50\\), a sample of 64 gives \\(\\bar{x} = 52\\). If \\(\\sigma = 8\\), find the value of the test statistic z.",
        options: ["0.25", "1", "2", "16"],
        answer: 2,
        explanation: "\\(z = \\frac{\\bar{x} - \\mu}{\\sigma/\\sqrt{n}} = \\frac{52 - 50}{8/8} = 2\\).",
      },
      {
        q: "In a sample of 100, the proportion with a certain attribute is 0.4. Find the standard error of the proportion.",
        options: ["0.024", "0.049", "0.24", "0.4"],
        answer: 1,
        explanation: "\\(SE = \\sqrt{\\frac{pq}{n}} = \\sqrt{\\frac{0.4 \\times 0.6}{100}} = \\sqrt{0.0024} \\approx 0.049\\).",
      },
      {
        q: "When testing whether two population means are equal, the null hypothesis is:",
        options: ["\\(H_0: \\mu_1 > \\mu_2\\)", "\\(H_0: \\mu_1 = \\mu_2\\)", "\\(H_0: \\mu_1 \\neq \\mu_2\\)", "\\(H_0: \\mu_1 < \\mu_2\\)"],
        answer: 1,
        explanation: "The null hypothesis states \"no difference\". The alternative is \\(\\mu_1 \\neq \\mu_2\\) (or > / < for a one-tailed test).",
      },
    ]),

    ...topic("Introduction to regression", [
      {
        q: "In regression analysis, the variable being predicted is called the:",
        options: ["Independent variable", "Dependent variable", "Explanatory variable", "Random variable"],
        answer: 1,
      },
      {
        q: "In the regression line \\(y = a + bx\\), the constant \\(b\\) is called the:",
        options: ["Intercept", "Regression coefficient (slope)", "Correlation coefficient", "Residual"],
        answer: 1,
      },
      {
        q: "The regression line of y on x is \\(y = 3 + 2x\\). Estimate y when \\(x = 5\\).",
        options: ["10", "13", "15", "25"],
        answer: 1,
        explanation: "\\(y = 3 + 2(5) = 13\\).",
      },
      {
        q: "The method of least squares finds the regression line that minimises the:",
        options: [
          "Sum of the residuals",
          "Sum of the squared residuals",
          "Sum of the x-values",
          "Number of outliers",
        ],
        answer: 1,
        explanation: "Residuals can be positive or negative, so they are squared before adding.",
      },
      {
        q: "The least squares regression line always passes through the point:",
        options: ["(0, 0)", "\\((\\bar{x}, \\bar{y})\\)", "(1, 1)", "\\((\\bar{x}, 0)\\)"],
        answer: 1,
      },
      {
        q: "For 5 pairs of values, \\(\\sum x = 15\\), \\(\\sum y = 40\\), \\(\\sum xy = 140\\) and \\(\\sum x^2 = 55\\). Find the regression line of y on x.",
        options: ["\\(y = 2 + 2x\\)", "\\(y = 8 + 2x\\)", "\\(y = 2 + 3x\\)", "\\(y = 2x\\)"],
        answer: 0,
        explanation: "\\(b = \\frac{n\\sum xy - \\sum x \\sum y}{n\\sum x^2 - (\\sum x)^2} = \\frac{700 - 600}{275 - 225} = 2\\). Then \\(a = \\bar{y} - b\\bar{x} = 8 - 2(3) = 2\\).",
      },
      {
        q: "A correlation coefficient of \\(r = 0\\) means that:",
        options: [
          "There is a perfect positive linear relationship",
          "There is no linear relationship",
          "There is a perfect negative linear relationship",
          "The variables are equal",
        ],
        answer: 1,
      },
    ]),
  ];
})();
