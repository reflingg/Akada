// AFIT Faculty of Computing course lists, by programme, level and semester.
// Source: AFIT_Courses_by_Faculty.pdf (compiled from the afit.edu.ng department pages, Dec 2026).
// Codes and titles are as AFIT published them, including its typos (e.g. CSS204, CYC102).
//
// Each course is "CODE|Title|units|status|app course id".
//   status: C = compulsory, R = required, E = elective
//   app course id (optional): the course in data/courses.js that has notes/questions for it.
//   Only link when the content really matches: Cyber Security's MTH101 is Set Theory,
//   not the Algebra and Trigonometry in our MTH 101 bank.
(() => {
  const list = (s) => s.trim().split("\n").map((line) => {
    const [code, title, units, status, course] = line.trim().split("|");
    return { code, title, units: Number(units) || 0, status: status || "", course: course || "" };
  });

  window.CURRICULUM = {
    cs: {
      100: [
        list(`
          CSC101|Introduction to Computer Science I|3|C|cos101
          CHM101|General Chemistry I|3|R
          PHY101|General Physics I (Mechanics, Thermal Physics and Waves)|3|R
          PHY107|General Physics Laboratory I|1|R
          MTH101|General Mathematics I (Algebra and Trigonometry)|3|R|mth101
          MTH103|General Mathematics III (Vector, Geometry and Dynamics)|3|R|mth103
          GST111|Communication in English I|2|C|gst111
          GST121|Use of Library, Study Skills and ICT|2|C
          GST113|Nigerian People and Culture|2|R`),
        list(`
          CSC102|Introduction to Problem Solving|3|C
          MTH102|General Mathematics II (Calculus)|3|R
          PHY102|General Physics II (Electricity, Magnetism and Modern Physics)|3|R
          PHY108|General Physics Laboratory II|1|R
          STA102|Statistics for Physical Sciences and Engineering|2|R
          BIO102|General Biology I|3|E
          GST112|Logic, Philosophy and Human Existence|2|E
          AFT112|Introduction to Aviation|1|R`),
      ],
      200: [
        list(`
          CSC201|Computer Programming I|3|C
          CSC205|Principles of Operating Systems I|3|C
          MTH201|Mathematical Methods|3|R
          GST223|Entrepreneurship Studies I|3|R
          GST225|Contemporary Health Issues|2|R
          GST211|Environment & Sustainable Development|2|R
          MTH205|Linear Algebra I|2|E
          CSC299|Industrial Training (12 weeks)|3|`),
        list(`
          CSC202|Computer Programming II|3|C
          CSS204|Fundamentals of Data Structures|3|C
          CSC218|Foundation of Sequential Programming|3|C
          CSC208|Discrete Structures (Computer Science)|3|C
          CSC212|Computer Hardware|3|R
          PHY202|Electric Circuit and Electronics|3|R
          MTH204|Linear Algebra II|2|E
          GST222|Communication in English II|2|C`),
      ],
      300: [
        list(`
          CSC301|Structured Programming|3|C
          CSC305|Principles of Operating Systems II|3|C
          CSC315|Computer Architecture and Organization I|3|R
          CSC321|System Analysis and Design|3|R
          CSC333|Computational Science & Numerical Methods|3|R
          GST311|Entrepreneurship Studies II|2|C
          CSC399|Industrial Training (12 weeks)|6|C`),
        list(`
          CSC310|Algorithms and Complexity Analysis|3|R
          CSC302|Object Oriented Programming|3|C
          CSC304|Data Management I|3|R
          CSC314|Computer Architecture and Organization II|3|R
          CSC316|Compiler Construction I|3|E
          CSC332|Survey of Programming Languages|4|C
          GST324|Leadership Skills|2|C
          GST322|Peace Studies and Conflict Resolution|2|C`),
      ],
      400: [
        list(`
          CSC401|Organization of Programming Language|3|R
          CSC411|Artificial Intelligence|3|R
          CSC403|Software Engineering|4|C
          CSC421|Net-Centric Computing|3|R
          CSC419|Project I|3|C
          CSC441|Human Computer Interaction|2|R
          CSC423|Computer Networks & Communications|3|C`),
        list(`
          CSC404|Data Management II|3|C
          CSC416|Compiler Construction II|3|E
          CSC482|Modelling and Simulation|3|E
          CSC416|Project Management|3|E
          CSC452|Formal Models of Computation|3|E
          CSC418|Project II|3|C`),
      ],
    },

    cyber: {
      100: [
        list(`
          CSC101|Introduction to Computer Science|2|C|cos101
          CHM101|General Chemistry I|3|R
          CHM103|Introduction to Programming|2|R
          BIO101|General Biology I|2|R
          GST113|Nigerian People and Culture|2|R
          GST101|Use of English I|1|R
          GST121|Use of Library, Study Skills and ICT|1|R
          MTH101|Elementary Set Theory|2|C
          MTH103|Trigonometry and Co-ordinate Geometry|2|C
          MTH105|Differential and Integral Calculus|2|C
          PHY101|General Physics I|2|C
          PHY107|General Physics Laboratory I|1|C
          AFT101|Introduction to Aviation|1|R`),
        list(`
          CYB102|Fundamentals of Cyber Security I|3|C
          CYC102|Introduction of Problem Solving|2|R
          GST102|Use of English II|2|R
          GST112|Logic, Philosophy and Human Existence|2|R
          MTH102|General Mathematics II|3|C
          PHY102|General Physics II|3|C
          PHY108|General Physics Laboratory II|1|C
          STA102|Statistics for Physical Science and Engineering|3|C`),
      ],
      200: [
        list(`
          CYB201|Fundamentals of Cyber Security II|2|C
          CYB203|Cybersecurity in Business and Industry|2|C
          CYB205|Introduction to Digital Forensics|2|C
          CSC201|Computer Programming I|3|C
          CSC205|Operating Systems|3|C
          MTH201|Mathematical Methods I|3|C
          MTH203|Linear Algebra I|2|C
          GST223|Introduction to Entrepreneurship|2|R`),
        list(`
          CYB202|System and Network Administration|3|C
          CYB204|Computer Communications Networks|3|C
          CYB206|Enterprise and Perimeter Security|2|C
          CYB208|Information Security Policy|2|C
          CSC202|Computer Programming II|3|C
          CSC204|Data Structures|3|C
          CSC208|Discrete Structures|3|C`),
      ],
      300: [
        list(`
          CYB301|Software Defined Networks|2|C
          CYB303|Cryptographic Techniques|2|C
          CYB305|Biometrics Security|2|C
          CYB307|Information Security Engineering|2|C
          CYB309|Systems Security|2|C
          CSC310|Algorithms and Complexity Analysis|3|C
          CSC315|Computer Organization and Architecture|3|C
          CSC321|Systems Analysis and Design|2|C
          GST311|Entrepreneurship|2|C`),
        list(`
          CYB399|Industrial Training|6|C`),
      ],
      400: [
        list(`
          CYB401|Database Management and Control Systems|2|C
          CYB403|Systems Vulnerability Assessment and Testing|3|C
          CYB405|Cloud Computing Security|2|C
          CYB407|Information Disaster Recovery|2|C
          CYB409|VoIP and Multimedia Security|2|C
          CSC403|Software Engineering|3|C
          CSC411|Artificial Intelligence|2|C
          CYB499|Final Year Students Project|6|C
          CYB413|Enterprise Security and Information Assurance|2|E
          CYB411|Security Strategies for Web Applications and Social Networks|2|E
          CYB415|Forensic Analysis|2|E
          CYB417|Threats, Exploits, and Countermeasures|2|E
          CYB419|Application Security|2|E`),
        list(`
          CYB402|Fault Tolerant Computing|2|C
          CYB404|Cryptography: Algorithms and Application|3|C
          CYB406|Cyber Law|1|C
          CYB408|Information Security Risk Analysis and Management|2|C
          CYB410|Ethical Hacking and Reverse Engineering|2|C
          CYB412|Special Topics on Information Security|2|C
          CSC482|Modelling and Simulation|3|R
          CYB414|Information Security Models|2|E
          CYB420|Privacy in a Networked World|2|E`),
      ],
    },
  };
})();
