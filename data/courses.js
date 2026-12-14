// ============================================================
//  APP SETTINGS + COURSES + QUESTIONS
//  Edit this file to change the app name, courses and questions.
// ============================================================

window.APP_CONFIG = {
  name: "Akada",
  tagline: "Study like an akada",
  // Accounts. Paste your Supabase project's URL and anon (public) key here (see supabase/README.md).
  // While these are empty the app runs in demo mode: accounts are saved on this device only.
  supabase: { url: "", anonKey: "" },
};

// Question format:
//   {
//     q: "Question text. Maths goes inside \\( ... \\), e.g. \\(x^2\\)",
//     options: ["A", "B", "C", "D"],
//     answer: 0,                 // index of the correct option (0 = A, 1 = B, ...)
//     explanation: "Optional. Shown after submitting.",
//     image: "/images/q1.png",   // optional diagram
//   }
//
// Big question banks live in data/questions/<course id>.js (add a <script> tag for each
// in index.html and list it in sw.js). A bank file replaces the course's questions below.
//
// Course settings:
//   duration            minutes allowed for one attempt
//   questionsPerAttempt how many questions to pick (randomly) each attempt
//
// NOTE: these are SAMPLE questions. Durations and question counts are placeholders
// until we confirm the real exam settings.

window.COURSES = [
  {
    id: "ain101",
    code: "AIN 101",
    title: "Introduction to Artificial Intelligence",
    duration: 30,
    questionsPerAttempt: 40,
    questions: [
      {
        q: "Who coined the term \"Artificial Intelligence\"?",
        options: ["Alan Turing", "John McCarthy", "Marvin Minsky", "Charles Babbage"],
        answer: 1,
        explanation: "John McCarthy introduced the term in the proposal for the 1956 Dartmouth workshop, which is regarded as the birth of AI as a field.",
      },
      {
        q: "The 1956 workshop widely regarded as the founding event of AI as a field took place at:",
        options: ["MIT", "Stanford University", "Dartmouth College", "Cambridge University"],
        answer: 2,
      },
      {
        q: "The test proposed in 1950 to judge whether a machine can show human-like intelligence in conversation is the:",
        options: ["Turing Test", "Lovelace Test", "Chinese Room Test", "Dartmouth Test"],
        answer: 0,
        explanation: "Alan Turing described the \"imitation game\" in his 1950 paper \"Computing Machinery and Intelligence\".",
      },
      {
        q: "Which branch of AI enables systems to learn from data without being explicitly programmed?",
        options: ["Robotics", "Expert systems", "Machine learning", "Computer graphics"],
        answer: 2,
      },
      {
        q: "Supervised learning trains a model using:",
        options: ["Unlabelled data", "Labelled data", "Rewards and penalties only", "No data at all"],
        answer: 1,
        explanation: "In supervised learning every training example has the correct answer (label). Learning from rewards and penalties is reinforcement learning.",
      },
      {
        q: "In AI, NLP stands for:",
        options: ["Neural Logic Programming", "Natural Language Processing", "Network Layer Protocol", "Non-Linear Planning"],
        answer: 1,
      },
      {
        q: "Which of the following is an example of narrow (weak) AI?",
        options: [
          "A machine with human-level intelligence in every task",
          "An email spam filter",
          "A self-aware robot",
          "A machine that is smarter than all humans",
        ],
        answer: 1,
        explanation: "Narrow AI is built for one specific task. All AI in use today is narrow AI.",
      },
    ],
  },
  {
    id: "cos101",
    code: "COS 101",
    title: "Introduction to Computer Science",
    duration: 30,
    questionsPerAttempt: 40,
    questions: [
      {
        q: "Who is widely regarded as the \"father of the computer\"?",
        options: ["Alan Turing", "Charles Babbage", "Blaise Pascal", "John von Neumann"],
        answer: 1,
        explanation: "Charles Babbage designed the Analytical Engine in the 1830s, which had the key parts of a modern computer.",
      },
      {
        q: "What is the binary equivalent of the decimal number 10?",
        options: ["1001", "1010", "1100", "1110"],
        answer: 1,
        explanation: "10 = 8 + 2 = \\(1\\times2^3 + 0\\times2^2 + 1\\times2^1 + 0\\times2^0\\) = 1010.",
      },
      {
        q: "Which of the following is an input device?",
        options: ["Monitor", "Printer", "Keyboard", "Speaker"],
        answer: 2,
        explanation: "A keyboard sends data into the computer. The others are output devices.",
      },
      {
        q: "CPU stands for:",
        options: ["Central Processing Unit", "Computer Personal Unit", "Central Program Utility", "Control Processing Unit"],
        answer: 0,
      },
      {
        q: "How many bits make up one byte?",
        options: ["4", "8", "16", "32"],
        answer: 1,
      },
      {
        q: "Which type of memory loses its contents when the power is switched off?",
        options: ["ROM", "Hard disk", "RAM", "Flash drive"],
        answer: 2,
        explanation: "RAM is volatile memory. ROM, hard disks and flash drives keep their data without power.",
      },
      {
        q: "Second-generation computers were built mainly with:",
        options: ["Vacuum tubes", "Transistors", "Integrated circuits", "Microprocessors"],
        answer: 1,
        explanation: "1st gen: vacuum tubes. 2nd gen: transistors. 3rd gen: integrated circuits. 4th gen: microprocessors.",
      },
    ],
  },
  {
    id: "gst111",
    code: "GST 111",
    title: "Communication in English",
    duration: 30,
    questionsPerAttempt: 40,
    questions: [
      {
        q: "Choose the correctly spelt word.",
        options: ["Acommodation", "Accomodation", "Accommodation", "Acomodation"],
        answer: 2,
        explanation: "\"Accommodation\" has a double c and a double m.",
      },
      {
        q: "What is the plural of \"criterion\"?",
        options: ["Criterions", "Criteria", "Criterias", "Criterion"],
        answer: 1,
      },
      {
        q: "In the communication process, the person who interprets the message is the:",
        options: ["Sender", "Encoder", "Receiver", "Channel"],
        answer: 2,
        explanation: "The receiver (decoder) interprets the message. The sender (encoder) creates it, and the channel carries it.",
      },
      {
        q: "Feedback in communication refers to:",
        options: [
          "The medium used to send the message",
          "The receiver's response to the message",
          "Noise that distorts the message",
          "The idea the sender wants to share",
        ],
        answer: 1,
      },
      {
        q: "Choose the word nearest in meaning to the word in capitals: He gave a CANDID answer.",
        options: ["Frank", "Rude", "Brief", "Clever"],
        answer: 0,
      },
      {
        q: "Choose the grammatically correct sentence.",
        options: [
          "Neither of the boys have done their homework.",
          "Neither of the boys has done his homework.",
          "Neither of the boys have done his homework.",
          "Neither of the boy has done their homework.",
        ],
        answer: 1,
        explanation: "\"Neither\" is singular, so it takes \"has\" and the singular pronoun \"his\".",
      },
      {
        q: "Choose the word opposite in meaning to the word in capitals: Water is SCARCE in the desert.",
        options: ["Rare", "Abundant", "Expensive", "Dirty"],
        answer: 1,
      },
    ],
  },
  {
    id: "mth101",
    code: "MTH 101",
    title: "Algebra and Trigonometry",
    duration: 30,
    questionsPerAttempt: 40,
    questions: [
      {
        q: "If \\(A = \\{1, 2, 3, 4\\}\\) and \\(B = \\{3, 4, 5\\}\\), find \\(A \\cap B\\).",
        options: ["\\(\\{1, 2\\}\\)", "\\(\\{3, 4\\}\\)", "\\(\\{1, 2, 3, 4, 5\\}\\)", "\\(\\{5\\}\\)"],
        answer: 1,
        explanation: "The intersection contains only the elements found in both sets: 3 and 4.",
      },
      {
        q: "Find the roots of \\(x^2 - 5x + 6 = 0\\).",
        options: ["\\(x = 1, 6\\)", "\\(x = -2, -3\\)", "\\(x = 2, 3\\)", "\\(x = -1, 6\\)"],
        answer: 2,
        explanation: "\\(x^2 - 5x + 6 = (x - 2)(x - 3) = 0\\), so \\(x = 2\\) or \\(x = 3\\).",
      },
      {
        q: "Find the sum of the first 10 terms of the arithmetic progression \\(2, 5, 8, \\ldots\\)",
        options: ["145", "155", "165", "175"],
        answer: 1,
        explanation: "\\(S_n = \\frac{n}{2}[2a + (n-1)d] = \\frac{10}{2}[4 + 27] = 155\\).",
      },
      {
        q: "Simplify \\((\\sqrt{3} + 1)(\\sqrt{3} - 1)\\).",
        options: ["\\(2\\)", "\\(4\\)", "\\(2\\sqrt{3}\\)", "\\(3\\)"],
        answer: 0,
        explanation: "Difference of two squares: \\((\\sqrt{3})^2 - 1^2 = 3 - 1 = 2\\).",
      },
      {
        q: "Evaluate \\(\\log_2 32\\).",
        options: ["4", "5", "6", "16"],
        answer: 1,
        explanation: "\\(2^5 = 32\\), so \\(\\log_2 32 = 5\\).",
      },
      {
        q: "Find the value of \\(\\sin 30^\\circ\\).",
        options: ["\\(\\frac{1}{2}\\)", "\\(\\frac{\\sqrt{3}}{2}\\)", "\\(\\frac{\\sqrt{2}}{2}\\)", "\\(1\\)"],
        answer: 0,
      },
      {
        q: "Simplify \\(\\sin^2\\theta + \\cos^2\\theta\\).",
        options: ["\\(0\\)", "\\(1\\)", "\\(\\tan^2\\theta\\)", "\\(2\\sin\\theta\\cos\\theta\\)"],
        answer: 1,
        explanation: "This is the Pythagorean identity: \\(\\sin^2\\theta + \\cos^2\\theta = 1\\) for every angle \\(\\theta\\).",
      },
      {
        q: "Express \\(60^\\circ\\) in radians.",
        options: ["\\(\\frac{\\pi}{6}\\)", "\\(\\frac{\\pi}{4}\\)", "\\(\\frac{\\pi}{3}\\)", "\\(\\frac{\\pi}{2}\\)"],
        answer: 2,
        explanation: "\\(60^\\circ \\times \\frac{\\pi}{180^\\circ} = \\frac{\\pi}{3}\\).",
      },
    ],
  },
  {
    id: "mth103",
    code: "MTH 103",
    title: "Vectors, Geometry and Dynamics",
    duration: 30,
    questionsPerAttempt: 40,
    questions: [
      {
        q: "Find the magnitude of the vector \\(\\mathbf{v} = 3\\mathbf{i} + 4\\mathbf{j}\\).",
        options: ["7", "1", "5", "25"],
        answer: 2,
        explanation: "\\(|\\mathbf{v}| = \\sqrt{3^2 + 4^2} = \\sqrt{25} = 5\\).",
      },
      {
        q: "Find the unit vector in the direction of \\(3\\mathbf{i} + 4\\mathbf{j}\\).",
        options: [
          "\\(3\\mathbf{i} + 4\\mathbf{j}\\)",
          "\\(\\frac{1}{5}(3\\mathbf{i} + 4\\mathbf{j})\\)",
          "\\(\\frac{1}{7}(3\\mathbf{i} + 4\\mathbf{j})\\)",
          "\\(\\frac{1}{25}(3\\mathbf{i} + 4\\mathbf{j})\\)",
        ],
        answer: 1,
        explanation: "Divide the vector by its magnitude, which is 5.",
      },
      {
        q: "If \\(\\mathbf{a} = 2\\mathbf{i} + 3\\mathbf{j}\\) and \\(\\mathbf{b} = 4\\mathbf{i} - \\mathbf{j}\\), find \\(\\mathbf{a} \\cdot \\mathbf{b}\\).",
        options: ["5", "11", "8", "-3"],
        answer: 0,
        explanation: "\\(\\mathbf{a}\\cdot\\mathbf{b} = (2)(4) + (3)(-1) = 8 - 3 = 5\\).",
      },
      {
        q: "Find the distance between the points \\((-1, 2)\\) and \\((5, 10)\\).",
        options: ["8", "10", "14", "\\(\\sqrt{28}\\)"],
        answer: 1,
        explanation: "\\(d = \\sqrt{(5-(-1))^2 + (10-2)^2} = \\sqrt{36 + 64} = 10\\).",
      },
      {
        q: "Find the gradient of the line through \\((1, 3)\\) and \\((3, 7)\\).",
        options: ["\\(\\frac{1}{2}\\)", "2", "4", "-2"],
        answer: 1,
        explanation: "\\(m = \\frac{7 - 3}{3 - 1} = \\frac{4}{2} = 2\\).",
      },
      {
        q: "Find the midpoint of the line joining \\((2, 4)\\) and \\((6, 8)\\).",
        options: ["\\((4, 6)\\)", "\\((8, 12)\\)", "\\((2, 2)\\)", "\\((3, 5)\\)"],
        answer: 0,
        explanation: "Midpoint \\(= \\left(\\frac{2+6}{2}, \\frac{4+8}{2}\\right) = (4, 6)\\).",
      },
      {
        q: "A force of 10 N acts on a body of mass 2 kg. Find its acceleration.",
        options: ["\\(0.2\\,\\text{m/s}^2\\)", "\\(5\\,\\text{m/s}^2\\)", "\\(12\\,\\text{m/s}^2\\)", "\\(20\\,\\text{m/s}^2\\)"],
        answer: 1,
        explanation: "Newton's second law: \\(a = \\frac{F}{m} = \\frac{10}{2} = 5\\,\\text{m/s}^2\\).",
      },
    ],
  },
  {
    id: "phy103",
    code: "PHY 103",
    title: "Vectors and Scalars",
    duration: 30,
    questionsPerAttempt: 40,
    questions: [
      {
        q: "Which of the following is a scalar quantity?",
        options: ["Velocity", "Force", "Acceleration", "Mass"],
        answer: 3,
        explanation: "Mass has magnitude only. The others have both magnitude and direction.",
      },
      {
        q: "Which of the following is a vector quantity?",
        options: ["Speed", "Distance", "Displacement", "Energy"],
        answer: 2,
        explanation: "Displacement has both magnitude and direction. Speed, distance and energy are scalars.",
      },
      {
        q: "Two forces of 3 N and 4 N act on a body at right angles to each other. Find the magnitude of their resultant.",
        options: ["1 N", "5 N", "7 N", "12 N"],
        answer: 1,
        explanation: "\\(R = \\sqrt{3^2 + 4^2} = \\sqrt{25} = 5\\,\\text{N}\\).",
      },
      {
        q: "Two forces of 5 N and 3 N act on a body in opposite directions. Find their resultant.",
        options: ["2 N", "8 N", "15 N", "\\(\\sqrt{34}\\) N"],
        answer: 0,
        explanation: "Forces in opposite directions subtract: \\(5 - 3 = 2\\,\\text{N}\\), in the direction of the 5 N force.",
      },
      {
        q: "The resultant of two forces of 6 N and 8 N can have any value between:",
        options: ["0 N and 14 N", "2 N and 14 N", "6 N and 8 N", "2 N and 10 N"],
        answer: 1,
        explanation: "The smallest resultant is \\(8 - 6 = 2\\,\\text{N}\\) (opposite directions) and the largest is \\(8 + 6 = 14\\,\\text{N}\\) (same direction).",
      },
      {
        q: "A force of 20 N acts at \\(60^\\circ\\) to the horizontal. Find its horizontal component.",
        options: ["10 N", "\\(10\\sqrt{3}\\) N", "20 N", "17 N"],
        answer: 0,
        explanation: "\\(F_x = F\\cos\\theta = 20\\cos 60^\\circ = 20 \\times 0.5 = 10\\,\\text{N}\\).",
      },
      {
        q: "The scalar (dot) product of two perpendicular vectors is:",
        options: ["1", "0", "The product of their magnitudes", "Undefined"],
        answer: 1,
        explanation: "\\(\\mathbf{a}\\cdot\\mathbf{b} = |\\mathbf{a}||\\mathbf{b}|\\cos 90^\\circ = 0\\).",
      },
    ],
  },
  {
    id: "sta111",
    code: "STA 111",
    title: "Descriptive Statistics",
    duration: 30,
    questionsPerAttempt: 40,
    questions: [], // full bank in data/questions/sta111.js
  },
];
