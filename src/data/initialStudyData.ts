import { StudyDay, StudyDayMeta, StudyMaterial, SubjectCourse } from "../types/study";

export const STUDY_DAYS_ORDER: StudyDay[] = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export const STUDY_DAYS_META: StudyDayMeta[] = [
  { day: "Monday", shortName: "Mon", dateIso: "2026-10-12", dateFormatted: "Oct 12", dayIndex: 0 },
  { day: "Tuesday", shortName: "Tue", dateIso: "2026-10-13", dateFormatted: "Oct 13", dayIndex: 1 },
  { day: "Wednesday", shortName: "Wed", dateIso: "2026-10-14", dateFormatted: "Oct 14", dayIndex: 2 },
  { day: "Thursday", shortName: "Thu", dateIso: "2026-10-15", dateFormatted: "Oct 15", dayIndex: 3 },
  { day: "Friday", shortName: "Fri", dateIso: "2026-10-16", dateFormatted: "Oct 16", dayIndex: 4 },
  { day: "Saturday", shortName: "Sat", dateIso: "2026-10-17", dateFormatted: "Oct 17", dayIndex: 5 },
  { day: "Sunday", shortName: "Sun", dateIso: "2026-10-18", dateFormatted: "Oct 18", dayIndex: 6 },
];

export const SAMPLE_COURSES: SubjectCourse[] = [
  {
    id: "subj-cs301",
    name: "Data Structures & Algorithms",
    code: "Data Structures & Algorithms",
    instructor: "Prof. E. Vance",
    assignedDay: "Monday",
    originalDay: "Monday",
    dueDate: "2026-10-16",
    targetHours: 4.0,
    completedHours: 2.0,
    priority: "High",
    masteryScore: 82,
    missedCount: 0,
    aiBrief: {
      overview:
        "Focuses on asymptotic analysis, dynamic programming, shortest-path graph algorithms, and proof invariants.",
      keyConcepts: [
        "Dijkstra & Bellman-Ford relaxation invariants on directed graphs",
        "Dynamic Programming optimal substructure and state memoization",
        "Amortized potential function analysis for priority queues",
      ],
      examPitfall:
        "Never apply Dijkstra's algorithm to graphs with negative edge weights; verify non-negativity first.",
      studyStrategy:
        "Dedicate Monday to deriving 2 recurrence relations on paper, followed by boundary-case coding problems.",
    },
    tasks: [
      {
        id: "task-cs301-1",
        subjectId: "subj-cs301",
        title: "Prove greedy exchange invariant for interval scheduling",
        priority: "High",
        status: "Completed",
        estimatedMinutes: 45,
        category: "Proof",
        dueDate: "2026-10-16",
      },
      {
        id: "task-cs301-2",
        subjectId: "subj-cs301",
        title: "Solve 3 dynamic programming knapsack problem variations",
        priority: "High",
        status: "In Focus",
        estimatedMinutes: 60,
        category: "Problem Set",
        dueDate: "2026-10-16",
      },
      {
        id: "task-cs301-3",
        subjectId: "subj-cs301",
        title: "Implement balanced AVL tree rotation test cases",
        priority: "Medium",
        status: "To Perform",
        estimatedMinutes: 45,
        category: "Implementation",
        dueDate: "2026-10-16",
      },
    ],
    quizQuestions: [
      {
        id: "q-cs301-1",
        subjectId: "subj-cs301",
        question:
          "Why does Dijkstra's shortest path algorithm fail when a graph contains edges with negative weights?",
        options: [
          "Its greedy invariant assumes adding edges can never decrease a path's total cost",
          "Binary heaps cannot store negative floating-point keys",
          "Adjacency lists only support undirected graph structures",
          "Relaxation requires O(V³) matrix multiplication",
        ],
        correctIndex: 0,
        explanation:
          "Dijkstra assumes the shortest distance to a vertex is permanently finalized upon extraction from the min-heap, which is violated by negative weights.",
        difficulty: "Core",
      },
      {
        id: "q-cs301-2",
        subjectId: "subj-cs301",
        question:
          "What is the average-case search time complexity in a Hash Table with uniform hashing?",
        options: [
          "O(1)",
          "O(log n)",
          "O(n)",
          "O(n log n)",
        ],
        correctIndex: 0,
        explanation:
          "With uniform hashing, collision chaining achieves expected O(1) time per lookup.",
        difficulty: "Core",
      },
      {
        id: "q-cs301-3",
        subjectId: "subj-cs301",
        question:
          "What is the theoretical worst-case comparison lower bound for comparison-based sorting algorithms like Merge Sort?",
        options: [
          "Ω(n log n)",
          "Ω(n)",
          "Ω(log n)",
          "Ω(n²)",
        ],
        correctIndex: 0,
        explanation:
          "Decision tree height theory proves any comparison sort needs at least log₂(n!) = Ω(n log n) comparisons.",
        difficulty: "Synthesis",
      },
      {
        id: "q-cs301-4",
        subjectId: "subj-cs301",
        question:
          "Which dynamic programming formulation solves the 0/1 Knapsack problem with weights W and values V?",
        options: [
          "dp[i][w] = max(dp[i-1][w], dp[i-1][w - wt[i]] + val[i])",
          "dp[i][w] = min(dp[i-1][w], dp[i][w - wt[i]])",
          "dp[i][w] = dp[i-1][w] * dp[i][w - 1]",
          "dp[i][w] = dp[i-1][w + wt[i]] - val[i]",
        ],
        correctIndex: 0,
        explanation:
          "At each item i, we either exclude it (dp[i-1][w]) or include it if weight allows (dp[i-1][w - wt[i]] + val[i]).",
        difficulty: "Applied",
      },
    ],
  },
  {
    id: "subj-math204",
    name: "Linear Algebra & Matrix Theory",
    code: "Linear Algebra & Matrix Theory",
    instructor: "Prof. K. Takahashi",
    assignedDay: "Tuesday",
    originalDay: "Tuesday",
    dueDate: "2026-10-17",
    targetHours: 3.5,
    completedHours: 1.5,
    priority: "High",
    masteryScore: 78,
    missedCount: 0,
    aiBrief: {
      overview:
        "Covers vector subspaces, determinant geometry, eigenvalue diagonalization, and Singular Value Decomposition (SVD).",
      keyConcepts: [
        "Rank-Nullity Theorem: dim(Col A) + dim(Null A) = number of columns",
        "Spectral Theorem for real symmetric matrices and orthogonal eigenbases",
        "Gram-Schmidt orthonormalization and least-squares projection",
      ],
      examPitfall:
        "Do not assume every square matrix is diagonalizable; verify algebraic multiplicity equals geometric multiplicity.",
      studyStrategy:
        "Work through 3x3 eigenspace decompositions by hand and verify determinant invariants.",
    },
    tasks: [
      {
        id: "task-math204-1",
        subjectId: "subj-math204",
        title: "Compute QR factorization via Gram-Schmidt orthonormalization",
        priority: "High",
        status: "Completed",
        estimatedMinutes: 50,
        category: "Problem Set",
        dueDate: "2026-10-17",
      },
      {
        id: "task-math204-2",
        subjectId: "subj-math204",
        title: "Solve 4 eigenvalue and eigenvector characteristic polynomials",
        priority: "High",
        status: "To Perform",
        estimatedMinutes: 45,
        category: "Exercises",
        dueDate: "2026-10-17",
      },
    ],
    quizQuestions: [
      {
        id: "q-math204-1",
        subjectId: "subj-math204",
        question:
          "For an m × n matrix A, what is the precise statement of the Rank-Nullity Theorem?",
        options: [
          "rank(A) + nullity(A) = n (number of columns)",
          "rank(A) + nullity(A) = m (number of rows)",
          "rank(A) × nullity(A) = determinant(A)",
          "rank(A) is always strictly equal to nullity(A)",
        ],
        correctIndex: 0,
        explanation:
          "The dimension of the column space plus the dimension of the null space equals the total number of columns n.",
        difficulty: "Core",
      },
      {
        id: "q-math204-2",
        subjectId: "subj-math204",
        question:
          "If a square matrix A has eigenvalue λ with eigenvector v, what is the value of A³ v?",
        options: [
          "λ³ v",
          "3λ v",
          "λ v",
          "v / λ³",
        ],
        correctIndex: 0,
        explanation:
          "Repeated application yields A(A(Av)) = A(A(λv)) = A(λ²v) = λ³ v.",
        difficulty: "Core",
      },
      {
        id: "q-math204-3",
        subjectId: "subj-math204",
        question:
          "Which property is always guaranteed for any real symmetric matrix A (where A = Aᵀ)?",
        options: [
          "All eigenvalues are real and eigenvectors from distinct eigenvalues are orthogonal",
          "All eigenvalues are purely imaginary numbers",
          "The determinant must always equal positive 1",
          "The trace must equal zero",
        ],
        correctIndex: 0,
        explanation:
          "By the Spectral Theorem, real symmetric matrices always possess real eigenvalues and an orthonormal eigenbasis.",
        difficulty: "Applied",
      },
      {
        id: "q-math204-4",
        subjectId: "subj-math204",
        question:
          "What is the determinant of a 2 × 2 matrix [[a, b], [c, d]]?",
        options: [
          "ad - bc",
          "ac - bd",
          "ad + bc",
          "(a + d) - (b + c)",
        ],
        correctIndex: 0,
        explanation:
          "The determinant of a 2x2 matrix is the product of main diagonal elements minus the product of anti-diagonal elements: ad - bc.",
        difficulty: "Core",
      },
    ],
  },
  {
    id: "subj-phys101",
    name: "Engineering Physics & Mechanics",
    code: "Engineering Physics & Mechanics",
    instructor: "Prof. R. Sharma",
    assignedDay: "Wednesday",
    originalDay: "Wednesday",
    dueDate: "2026-10-18",
    targetHours: 3.0,
    completedHours: 1.0,
    priority: "Medium",
    masteryScore: 74,
    missedCount: 0,
    aiBrief: {
      overview:
        "Classical mechanics, angular momentum conservation, harmonic oscillators, and thermodynamic cycles.",
      keyConcepts: [
        "Lagrangian formulation and generalized coordinates",
        "Damped harmonic oscillations and resonance frequency",
        "Carnot cycle efficiency bounds and entropy definitions",
      ],
      examPitfall:
        "Check sign conventions for work done by vs work done on a system.",
      studyStrategy:
        "Solve free-body diagrams and energy balance equations step-by-step.",
    },
    tasks: [
      {
        id: "task-phys101-1",
        subjectId: "subj-phys101",
        title: "Derive equation of motion for coupled oscillators",
        priority: "Medium",
        status: "To Perform",
        estimatedMinutes: 45,
        category: "Derivation",
        dueDate: "2026-10-18",
      },
      {
        id: "task-phys101-2",
        subjectId: "subj-phys101",
        title: "Compute heat transfer and work done in ideal Carnot engine",
        priority: "Medium",
        status: "In Focus",
        estimatedMinutes: 40,
        category: "Thermodynamics",
        dueDate: "2026-10-18",
      },
    ],
    quizQuestions: [
      {
        id: "q-phys101-1",
        subjectId: "subj-phys101",
        question:
          "What physical quantity is conserved in any closed system experiencing zero net external torque?",
        options: [
          "Total angular momentum",
          "Linear kinetic energy only",
          "Internal thermodynamic entropy",
          "Centripetal acceleration",
        ],
        correctIndex: 0,
        explanation:
          "By Noether's theorem and rotational mechanics (τ = dL/dt), zero net torque guarantees conservation of angular momentum.",
        difficulty: "Core",
      },
      {
        id: "q-phys101-2",
        subjectId: "subj-phys101",
        question:
          "A spring-mass system has mass m and spring constant k. What is its natural angular frequency ω?",
        options: [
          "√(k / m)",
          "√(m / k)",
          "2π · (k / m)",
          "k / m²",
        ],
        correctIndex: 0,
        explanation:
          "The governing differential equation m x'' + k x = 0 leads to the characteristic frequency ω = √(k/m).",
        difficulty: "Core",
      },
      {
        id: "q-phys101-3",
        subjectId: "subj-phys101",
        question:
          "What is the maximum theoretical efficiency η of a heat engine operating between temperatures T_cold and T_hot (in Kelvin)?",
        options: [
          "1 - (T_cold / T_hot)",
          "(T_hot - T_cold) / T_cold",
          "T_cold / T_hot",
          "1 + (T_hot / T_cold)",
        ],
        correctIndex: 0,
        explanation:
          "The Carnot efficiency formula η = 1 - (T_C / T_H) represents the upper thermodynamic limit for any reversible engine.",
        difficulty: "Applied",
      },
    ],
  },
];

export const SAMPLE_STUDY_MATERIALS: StudyMaterial[] = [
  {
    id: "mat-sample-1",
    subjectId: "subj-cs301",
    title: "Graph Traversal & Shortest Path Lecture Slides",
    fileName: "DSA_Lecture04_Graphs.pdf",
    fileSizeFormatted: "2.4 MB",
    fileType: "pdf",
    uploadDate: "2026-10-10",
    pageCount: 38,
    summary: "Comprehensive lecture slides covering Dijkstra's single-source shortest path, priority queue relaxations, and Bellman-Ford negative cycle edge cases.",
    textContent: `# Chapter 4: Graph Traversal & Shortest Paths

1. Dijkstra's Algorithm Invariant:
- Once a vertex u is added to the closed set S, dist[u] is guaranteed to be the shortest path weight from source s to u.
- Prerequisite: Non-negative edge weights w(u, v) >= 0.
- Asymptotic Complexity with Min-Heap: O((V + E) log V).

2. Bellman-Ford Algorithm:
- Relaxes all |V|-1 edges iteratively across |V|-1 passes.
- Detects negative cycles reachable from source s.
- Asymptotic Complexity: O(V * E).

3. Key Exam Points:
- Triangle Inequality: dist[v] <= dist[u] + w(u, v)
- Verify edge weight conditions before executing greedy search.`,
  },
  {
    id: "mat-sample-2",
    subjectId: "subj-math210",
    title: "Characteristic Polynomials & Eigenvalues Summary",
    fileName: "LinearAlgebra_Eigenvalues_Notes.pdf",
    fileSizeFormatted: "1.2 MB",
    fileType: "pdf",
    uploadDate: "2026-10-09",
    pageCount: 16,
    summary: "Essential formula sheet covering characteristic equations, eigenspaces, geometric multiplicity, and spectral decomposition.",
    textContent: `# Linear Algebra: Eigenvalues & Diagonalization

1. Characteristic Equation:
- det(A - λI) = 0.
- Roots of characteristic polynomial P(λ) yield the eigenvalues λ_i.

2. Invariants & Trace:
- Sum of eigenvalues: sum(λ_i) = tr(A).
- Product of eigenvalues: prod(λ_i) = det(A).

3. Diagonalizability Theorem:
- Matrix A is diagonalizable iff geometric multiplicity = algebraic multiplicity for every distinct eigenvalue.
- Spectral Theorem: Any real symmetric matrix has an orthonormal basis of eigenvectors.`,
  },
  {
    id: "mat-sample-3",
    subjectId: "subj-phys101",
    title: "Classical Mechanics & Torque Formulas",
    fileName: "Mechanics_Conservation_Laws.docx",
    fileSizeFormatted: "860 KB",
    fileType: "docx",
    uploadDate: "2026-10-08",
    pageCount: 12,
    summary: "Conservation laws for angular momentum, rotational inertia tensor derivations, and Carnot thermal cycle efficiencies.",
    textContent: `# Classical Mechanics & Thermodynamics Cheat Sheet

1. Angular Momentum & Rotational Motion:
- Angular momentum vector: L = r × p.
- Newton's Second Law for rotation: τ_net = dL/dt.
- Conservation: If τ_net = 0, total angular momentum L is conserved.

2. Simple Harmonic Oscillator:
- Equation of motion: m x'' + k x = 0.
- Natural angular frequency: ω = √(k / m).
- Period: T = 2π / ω = 2π √(m / k).

3. Carnot Efficiency:
- Maximum reversible efficiency: η_carnot = 1 - (T_cold / T_hot).`,
  },
];

