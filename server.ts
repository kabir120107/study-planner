import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function buildFallbackSubjectInsights(
  subjectName: string,
  assignedDay: string,
  dueDate: string
) {
  const sLower = subjectName.toLowerCase();

  let overview = `${subjectName} focuses on fundamental theoretical principles, core problem-solving models, and applied synthesis scheduled for deep focus on ${assignedDay} before the ${dueDate} deadline.`;
  let keyConcepts = [
    `Core theoretical foundations, definitions, and boundary conditions in ${subjectName}`,
    `Analytical step-by-step problem-solving heuristics and derivations`,
    `Applied synthesis connecting lecture theorems to assignment problem sets`,
  ];
  let examPitfall = `Failing to verify edge cases and initial boundary conditions on timed assessments.`;
  let studyStrategy = `Spend the first 45 minutes on active derivation from first principles, followed by 60 minutes of timed problem sets.`;

  if (sLower.includes("math") || sLower.includes("algebra") || sLower.includes("calculus") || sLower.includes("statistic")) {
    overview = `${subjectName} develops mathematical rigor, formal proof techniques, vector transformations, and analytical calculus models.`;
    keyConcepts = [
      "Vector spaces, rank-nullity theorem, and linear transformations",
      "Eigenvalues, eigenvectors, and spectral matrix diagonalization",
      "Multivariable derivatives, gradients, and optimization conditions",
    ];
    examPitfall = "Assuming matrices commute under multiplication or dividing by zero determinants without verification.";
    studyStrategy = "Solve 4 multi-step proof problems by hand without looking at the solutions manual.";
  } else if (
    sLower.includes("algorithm") ||
    sLower.includes("data structure") ||
    sLower.includes("computer") ||
    sLower.includes("code") ||
    sLower.includes("program") ||
    sLower.includes("software")
  ) {
    overview = `${subjectName} examines computational complexity, algorithm design invariants, data structures, and memory-efficient execution.`;
    keyConcepts = [
      "Asymptotic time and space complexity analysis (Big-O, Omega, Theta)",
      "Dynamic programming optimal substructure and state memoization",
      "Graph traversals (BFS, DFS, Dijkstra, Bellman-Ford) and tree structures",
    ];
    examPitfall = "Applying Dijkstra's algorithm to graphs with negative edge weights or forgetting base cases in recursion.";
    studyStrategy = "Write algorithm recurrences on paper and trace array boundary cases before writing code.";
  } else if (sLower.includes("physic") || sLower.includes("mechanic") || sLower.includes("thermo")) {
    overview = `${subjectName} explores physical conservation laws, analytical mechanics, wave equations, and thermodynamic equilibria.`;
    keyConcepts = [
      "Conservation of energy, linear momentum, and angular momentum",
      "Newtonian equations of motion and free-body force diagrams",
      "Harmonic oscillations, resonance frequencies, and wave propagation",
    ];
    examPitfall = "Confusing internal vs external forces and misidentifying coordinate reference frames.";
    studyStrategy = "Draw clear free-body diagrams with annotated unit vectors before writing differential equations.";
  } else if (sLower.includes("chem") || sLower.includes("organic") || sLower.includes("bioch")) {
    overview = `${subjectName} analyzes molecular reaction dynamics, chemical thermodynamics, bonding orbitals, and stoichiometry.`;
    keyConcepts = [
      "Chemical equilibrium constants and Le Chatelier's principle",
      "Thermodynamic enthalpy, entropy, and Gibbs free energy (ΔG = ΔH - TΔS)",
      "Reaction kinetics, rate laws, and activation energy barriers",
    ];
    examPitfall = "Forgetting to balance chemical redox equations before applying stoichiometric ratios.";
    studyStrategy = "Work through equilibrium ICE tables and molecular orbital diagrams step-by-step.";
  } else if (sLower.includes("bio") || sLower.includes("medic") || sLower.includes("genet") || sLower.includes("anat")) {
    overview = `${subjectName} investigates cellular biochemical pathways, genetic inheritance, physiology, and molecular biological systems.`;
    keyConcepts = [
      "DNA replication, transcription, and ribosomal translation mechanisms",
      "Cellular respiration (glycolysis, Krebs cycle, oxidative phosphorylation)",
      "Mendelian genetics, chromosome mapping, and signal transduction cascades",
    ];
    examPitfall = "Confusing negative feedback homeostasis with positive feedback runaway loops.";
    studyStrategy = "Diagram metabolic pathways and test active recall of enzyme regulation mechanisms.";
  } else if (sLower.includes("econ") || sLower.includes("finance") || sLower.includes("market") || sLower.includes("account")) {
    overview = `${subjectName} models market equilibria, microeconomic consumer choice, monetary transmission, and fiscal policy dynamics.`;
    keyConcepts = [
      "Supply, demand elasticity, and deadweight loss welfare analysis",
      "IS-LM macroeconomic equilibrium and central bank policy interest rates",
      "Comparative advantage, game theory Nash equilibria, and market failures",
    ];
    examPitfall = "Confusing shifts of a demand curve with movements along the demand curve.";
    studyStrategy = "Sketch supply-demand and monetary policy shock curves with annotated short-run vs long-run transitions.";
  } else if (sLower.includes("hist") || sLower.includes("civiliz") || sLower.includes("politi") || sLower.includes("gov")) {
    overview = `${subjectName} analyzes geopolitical shifts, historical causality, institutional developments, and primary source interpretations.`;
    keyConcepts = [
      "Historiographical analysis of primary vs secondary documentary evidence",
      "Socio-economic catalysts behind constitutional and industrial revolutions",
      "Balance-of-power treaties, diplomatic coalitions, and statecraft models",
    ];
    examPitfall = "Anachronistically projecting contemporary norms onto historical actors or stating dates without causal analysis.";
    studyStrategy = "Construct comparative chronological timelines connecting social conditions to political upheavals.";
  } else if (sLower.includes("psych") || sLower.includes("neuro") || sLower.includes("cognit")) {
    overview = `${subjectName} explores cognitive architectures, neural substrates of behavior, developmental milestones, and experimental psychology methodology.`;
    keyConcepts = [
      "Classical and operant conditioning paradigms and reinforcement schedules",
      "Neurotransmitter pathways (dopamine, serotonin, GABA) and synaptic plasticity",
      "Cognitive biases, dual-process theory (System 1 vs System 2), and memory consolidation",
    ];
    examPitfall = "Confusing correlation with causation in non-experimental correlational studies.";
    studyStrategy = "Practice identifying independent and dependent variables in hypothetical experiment setups.";
  } else if (sLower.includes("lit") || sLower.includes("english") || sLower.includes("writ") || sLower.includes("phil")) {
    overview = `${subjectName} investigates thematic structures, philosophical argumentation, rhetorical figures, and critical textual hermeneutics.`;
    keyConcepts = [
      "Deductive validity, inductive strength, and formal logical fallacies",
      "Epistemological distinctions: rationalism, empiricism, and constructivism",
      "Rhetorical modes, figurative irony, and close reading text analysis",
    ];
    examPitfall = "Conflating an author's personal viewpoint with the perspectives of fictional narrators.";
    studyStrategy = "Draft 1-paragraph thesis arguments with two counter-argument refutations.";
  }

  return {
    overview,
    keyConcepts,
    examPitfall,
    studyStrategy,
    recommendedTasks: [
      {
        title: `Synthesize 1-page summary of key concepts in ${subjectName}`,
        priority: "High",
        estimatedMinutes: 45,
        category: "Concept Review",
      },
      {
        title: `Solve 4 high-yield practice problems for ${subjectName}`,
        priority: "High",
        estimatedMinutes: 60,
        category: "Problem Set",
      },
      {
        title: `Review weak areas and past exam questions before ${dueDate}`,
        priority: "Medium",
        estimatedMinutes: 30,
        category: "Exam Prep",
      },
    ],
  };
}

// Comprehensive Academic Subject Quiz Database
// Every subject receives 5-6 authentic, technical, subject-specific questions that test actual domain facts and methods.
function buildFallbackQuizQuestions(subjectName: string, _lang = "en") {
  const s = subjectName.toLowerCase();

  if (s.includes("algorithm") || s.includes("data structure") || s.includes("computer") || s.includes("code") || s.includes("program")) {
    return [
      {
        question: `In Computer Science (${subjectName}), which data structure provides O(1) average-time complexity for key insertion and retrieval?`,
        options: [
          "Hash Table with uniform hashing",
          "Balanced Binary Search Tree (AVL)",
          "Singly Linked List",
          "Binary Max-Heap",
        ],
        correctIndex: 0,
        explanation: "Hash tables achieve average O(1) lookup and insertion when key collisions are minimized with a good hash function.",
        difficulty: "Core",
      },
      {
        question: `When executing Dijkstra's shortest path algorithm on a directed graph, what condition causes it to fail?`,
        options: [
          "Presence of edges with negative weights",
          "The graph having cycles with positive weights",
          "Having more vertices than edges",
          "Vertices having odd in-degrees",
        ],
        correctIndex: 0,
        explanation: "Dijkstra's greedy invariant assumes distance can never decrease along expanded paths, which fails when negative weights exist.",
        difficulty: "Applied",
      },
      {
        question: `What is the theoretical worst-case time complexity lower bound for comparison-based sorting algorithms?`,
        options: [
          "Ω(n log n)",
          "Ω(n)",
          "Ω(log n)",
          "Ω(n²)",
        ],
        correctIndex: 0,
        explanation: "By decision-tree lower bound theory, any comparison-based sort requires at least Ω(n log n) comparisons.",
        difficulty: "Synthesis",
      },
      {
        question: `In Dynamic Programming, what two essential properties must a problem exhibit for DP to be applicable?`,
        options: [
          "Optimal substructure and overlapping subproblems",
          "Greedy choice property and polynomial matrix rank",
          "Divide and conquer without overlapping states",
          "Exponential state space and memoization prohibition",
        ],
        correctIndex: 0,
        explanation: "Dynamic programming requires optimal substructure (optimal solution composed of optimal sub-solutions) and overlapping subproblems.",
        difficulty: "Core",
      },
      {
        question: `Which tree traversal visits nodes in non-decreasing order when performed on a Binary Search Tree (BST)?`,
        options: [
          "In-order traversal (Left, Root, Right)",
          "Pre-order traversal (Root, Left, Right)",
          "Post-order traversal (Left, Right, Root)",
          "Breadth-first level-order traversal",
        ],
        correctIndex: 0,
        explanation: "In-order traversal visits the left subtree, the current node, then the right subtree, producing strictly sorted order in a valid BST.",
        difficulty: "Core",
      },
    ];
  }

  if (s.includes("math") || s.includes("algebra") || s.includes("calculus") || s.includes("statistic")) {
    return [
      {
        question: `In Linear Algebra (${subjectName}), for an m × n matrix A, what does the Rank-Nullity Theorem state?`,
        options: [
          "rank(A) + nullity(A) = n (number of columns)",
          "rank(A) + nullity(A) = m (number of rows)",
          "rank(A) × nullity(A) = det(A)",
          "rank(A) - nullity(A) = 0",
        ],
        correctIndex: 0,
        explanation: "The Rank-Nullity Theorem states that the dimension of the column space plus the dimension of the null space equals the total number of columns n.",
        difficulty: "Core",
      },
      {
        question: `What is the first derivative of f(x) = ln(3x² + 1) with respect to x?`,
        options: [
          "6x / (3x² + 1)",
          "3x / (3x² + 1)",
          "1 / (3x² + 1)",
          "6x · ln(3x² + 1)",
        ],
        correctIndex: 0,
        explanation: "By the chain rule, d/dx[ln(u)] = u'/u. Here u = 3x² + 1, so u' = 6x, giving 6x / (3x² + 1).",
        difficulty: "Applied",
      },
      {
        question: `If a square matrix A has an eigenvalue λ with corresponding eigenvector v, what is the result of A² v?`,
        options: [
          "λ² v",
          "2λ v",
          "λ v",
          "v / λ",
        ],
        correctIndex: 0,
        explanation: "A² v = A(Av) = A(λv) = λ(Av) = λ(λv) = λ² v.",
        difficulty: "Applied",
      },
      {
        question: `What is the value of the definite integral ∫ from 0 to π of sin(x) dx?`,
        options: [
          "2",
          "0",
          "1",
          "π",
        ],
        correctIndex: 0,
        explanation: "∫ sin(x) dx = -cos(x). Evaluating from 0 to π: -cos(π) - (-cos(0)) = -(-1) - (-1) = 1 + 1 = 2.",
        difficulty: "Core",
      },
      {
        question: `In probability theory, which theorem states that the sample mean of independent and identically distributed variables converges in distribution to a normal distribution?`,
        options: [
          "Central Limit Theorem",
          "Law of Large Numbers",
          "Bayes' Theorem",
          "Markov's Inequality",
        ],
        correctIndex: 0,
        explanation: "The Central Limit Theorem guarantees that as sample size grows, the normalized sum of i.i.d. random variables approaches a standard normal distribution.",
        difficulty: "Synthesis",
      },
    ];
  }

  if (s.includes("physic") || s.includes("mechanic") || s.includes("thermo")) {
    return [
      {
        question: `In Physics (${subjectName}), what conservation law holds when a physical system experiences zero net external torque?`,
        options: [
          "Conservation of angular momentum",
          "Conservation of kinetic energy only",
          "Conservation of linear acceleration",
          "Conservation of centripetal force",
        ],
        correctIndex: 0,
        explanation: "By rotational dynamics (τ = dL/dt), zero net external torque implies dL/dt = 0, so total angular momentum L is conserved.",
        difficulty: "Core",
      },
      {
        question: `A simple harmonic oscillator has mass m and spring constant k. What is its natural angular frequency ω?`,
        options: [
          "√(k / m)",
          "√(m / k)",
          "2π · (k / m)",
          "k / m²",
        ],
        correctIndex: 0,
        explanation: "For a simple spring-mass oscillator, ω = √(k/m), leading to a period of T = 2π√(m/k).",
        difficulty: "Applied",
      },
      {
        question: `According to the First Law of Thermodynamics, how is the change in internal energy ΔU defined?`,
        options: [
          "ΔU = Q - W (Heat added minus work done by system)",
          "ΔU = Q + W + TΔS",
          "ΔU = P · V",
          "ΔU = 0 for all spontaneous processes",
        ],
        correctIndex: 0,
        explanation: "The first law states energy conservation: the internal energy increase ΔU equals heat input Q minus mechanical work W done by the system.",
        difficulty: "Core",
      },
      {
        question: `Which Maxwell equation states that magnetic monopoles do not exist in classical electromagnetism?`,
        options: [
          "Gauss's law for magnetism (∇ · B = 0)",
          "Gauss's law for electricity (∇ · E = ρ / ε₀)",
          "Faraday's law of induction (∇ × E = -∂B/∂t)",
          "Ampère-Maxwell law (∇ × B = μ₀J + μ₀ε₀ ∂E/∂t)",
        ],
        correctIndex: 0,
        explanation: "∇ · B = 0 states that the divergence of the magnetic field B is zero everywhere, meaning magnetic field lines form closed loops and isolated monopoles do not exist.",
        difficulty: "Synthesis",
      },
      {
        question: `In special relativity, as an object's speed v approaches the speed of light c, what happens to its relativistic momentum?`,
        options: [
          "It approaches infinity",
          "It remains equal to classical m·v",
          "It drops to zero",
          "It oscillates at frequency c/v",
        ],
        correctIndex: 0,
        explanation: "Relativistic momentum is p = γmv = mv / √(1 - v²/c²). As v → c, the denominator approaches zero and p approaches infinity.",
        difficulty: "Applied",
      },
    ];
  }

  if (s.includes("chem") || s.includes("organic") || s.includes("bioch")) {
    return [
      {
        question: `In Chemistry (${subjectName}), according to Le Chatelier's principle, what happens to an exothermic reaction (ΔH < 0) at equilibrium when the temperature is increased?`,
        options: [
          "The equilibrium shifts toward the reactants (left)",
          "The equilibrium shifts toward the products (right)",
          "The equilibrium constant K increases exponentially",
          "The reaction rate for the forward reaction drops to zero",
        ],
        correctIndex: 0,
        explanation: "For an exothermic reaction, heat is a product. Adding heat shifts the equilibrium toward the reactants to absorb thermal energy.",
        difficulty: "Core",
      },
      {
        question: `What hybridization and molecular geometry are characteristic of the central carbon in methane (CH₄)?`,
        options: [
          "sp³ hybridization with tetrahedral geometry (109.5°)",
          "sp² hybridization with trigonal planar geometry (120°)",
          "sp hybridization with linear geometry (180°)",
          "dsp³ hybridization with trigonal bipyramidal geometry",
        ],
        correctIndex: 0,
        explanation: "Methane has 4 single C-H bonds with no lone pairs on carbon, forming an sp³ tetrahedral structure with bond angles of 109.5°.",
        difficulty: "Core",
      },
      {
        question: `In Organic Chemistry, which mechanism features a single concerted step with inversion of stereochemical configuration?`,
        options: [
          "SN2 substitution mechanism",
          "SN1 two-step carbocation substitution",
          "E1 unimolecular elimination",
          "Radical halogenation initiation",
        ],
        correctIndex: 0,
        explanation: "The SN2 mechanism involves backside nucleophilic attack in a single concerted transition state, causing Walden inversion.",
        difficulty: "Applied",
      },
      {
        question: `What thermodynamic criterion defines a spontaneous process at constant temperature and pressure?`,
        options: [
          "ΔG < 0 (Negative change in Gibbs free energy)",
          "ΔH > 0 (Positive enthalpy change)",
          "ΔS_system < 0 (Negative system entropy)",
          "ΔG = 0 (Chemical equilibrium)",
        ],
        correctIndex: 0,
        explanation: "A process is thermodynamically spontaneous at constant T and P when Gibbs free energy decreases: ΔG = ΔH - TΔS < 0.",
        difficulty: "Core",
      },
      {
        question: `Which buffer system is primarily responsible for maintaining human blood pH around 7.4?`,
        options: [
          "Carbonic acid / Bicarbonate buffer system (H₂CO₃ / HCO₃⁻)",
          "Phosphate buffer system (H₂PO₄⁻ / HPO₄²⁻)",
          "Ammonia / Ammonium buffer system (NH₃ / NH₄⁺)",
          "Hydrochloric acid / Sodium chloride system",
        ],
        correctIndex: 0,
        explanation: "The carbonic acid-bicarbonate buffer system is the primary physiological extracellular buffer regulating arterial blood pH.",
        difficulty: "Applied",
      },
    ];
  }

  if (s.includes("bio") || s.includes("medic") || s.includes("genet") || s.includes("anat")) {
    return [
      {
        question: `In Biology (${subjectName}), which organelle is the site of the citric acid cycle (Krebs cycle) and oxidative phosphorylation in eukaryotic cells?`,
        options: [
          "Mitochondria (matrix and inner membrane)",
          "Endoplasmic reticulum cisternae",
          "Golgi apparatus vesicles",
          "Nucleolus ribosome assembly area",
        ],
        correctIndex: 0,
        explanation: "The citric acid cycle occurs in the mitochondrial matrix, while oxidative phosphorylation takes place across the inner mitochondrial cristae.",
        difficulty: "Core",
      },
      {
        question: `During DNA replication, which enzyme is responsible for unwinding the double helix at the replication fork?`,
        options: [
          "DNA Helicase",
          "DNA Ligase",
          "DNA Polymerase III",
          "Topoisomerase alone",
        ],
        correctIndex: 0,
        explanation: "DNA Helicase breaks hydrogen bonds between base pairs to unwind and separate parental DNA strands at the replication fork.",
        difficulty: "Core",
      },
      {
        question: `In Mendelian genetics, crossing two heterozygous individuals (Aa × Aa) produces which expected phenotypic ratio under complete dominance?`,
        options: [
          "3 : 1 (Dominant to Recessive)",
          "1 : 2 : 1",
          "9 : 3 : 3 : 1",
          "1 : 1",
        ],
        correctIndex: 0,
        explanation: "The genotype ratio is 1 AA : 2 Aa : 1 aa. Because AA and Aa express the dominant phenotype, the phenotypic ratio is 3 dominant : 1 recessive.",
        difficulty: "Core",
      },
      {
        question: `What is the function of the myelin sheath surrounding the axon of a neuron?`,
        options: [
          "Increases action potential conduction speed via saltatory conduction",
          "Synthesizes neurotransmitters in the synaptic cleft",
          "Directly stores glycogen for cellular respiration",
          "Filters toxic metabolites from the cerebral spinal fluid",
        ],
        correctIndex: 0,
        explanation: "Myelin insulates the axon, allowing action potentials to jump rapidly between nodes of Ranvier in saltatory conduction.",
        difficulty: "Applied",
      },
      {
        question: `Which cellular division phase is characterized by sister chromatids separating and moving toward opposite spindle poles?`,
        options: [
          "Anaphase",
          "Metaphase",
          "Prophase",
          "Telophase",
        ],
        correctIndex: 0,
        explanation: "During anaphase, cohesin proteins are cleaved, and kinetochore microtubules pull sister chromatids toward opposite spindle poles.",
        difficulty: "Core",
      },
    ];
  }

  if (s.includes("econ") || s.includes("finance") || s.includes("market") || s.includes("account")) {
    return [
      {
        question: `In Economics (${subjectName}), what happens to market equilibrium when the government sets a binding price ceiling below the market equilibrium price?`,
        options: [
          "A shortage occurs and deadweight loss is created in the market",
          "Supply increases infinitely to eliminate shortages",
          "Producer surplus increases to its maximum possible level",
          "Total economic surplus reaches the Pareto efficient optimum",
        ],
        correctIndex: 0,
        explanation: "A binding price ceiling leads to quantity demanded exceeding quantity supplied (shortage) and creates deadweight loss.",
        difficulty: "Core",
      },
      {
        question: `In macroeconomics, what does the Taylor Rule prescribe for central bank monetary policy?`,
        options: [
          "Raising nominal interest rates when inflation rises above the central bank target",
          "Fixing the money supply to gold reserves permanently",
          "Maintaining negative interest rates during economic booms",
          "Eliminating government bond open-market operations",
        ],
        correctIndex: 0,
        explanation: "The Taylor Rule specifies raising policy interest rates more than one-for-one with inflation above target to increase real interest rates and cool overheating.",
        difficulty: "Applied",
      },
      {
        question: `What distinguishes a public good from a private good in microeconomic welfare theory?`,
        options: [
          "Public goods are non-excludable and non-rivalrous in consumption",
          "Public goods are produced solely by private monopolies",
          "Public goods have perfectly inelastic demand curves",
          "Public goods always carry negative externalities",
        ],
        correctIndex: 0,
        explanation: "Public goods cannot exclude non-payers (non-excludable) and one person's consumption does not reduce availability to others (non-rivalrous).",
        difficulty: "Core",
      },
      {
        question: `In financial valuation, what does the Capital Asset Pricing Model (CAPM) beta (β) measure?`,
        options: [
          "Systematic market risk of an asset relative to the broader market",
          "Idiosyncratic firm-specific unsystematic risk",
          "The compound annual growth rate of corporate dividends",
          "The ratio of book value to market value of debt",
        ],
        correctIndex: 0,
        explanation: "Beta measures sensitivity of an asset's returns to overall market returns, representing non-diversifiable systematic risk.",
        difficulty: "Applied",
      },
    ];
  }

  if (s.includes("hist") || s.includes("civiliz") || s.includes("politi") || s.includes("gov")) {
    return [
      {
        question: `In History (${subjectName}), what landmark 1648 treaty established the modern system of sovereign nation-states?`,
        options: [
          "Peace of Westphalia",
          "Treaty of Versailles",
          "Congress of Vienna",
          "Treaty of Utrecht",
        ],
        correctIndex: 0,
        explanation: "The Peace of Westphalia (1648) ended the Thirty Years' War and established the principle of national sovereignty (Westphalian sovereignty).",
        difficulty: "Core",
      },
      {
        question: `Which fundamental principle of constitutional government was articulated by Montesquieu in 'The Spirit of the Laws'?`,
        options: [
          "Separation of powers into legislative, executive, and judicial branches",
          "Absolute divine right of monarchical rule",
          "Direct democracy without representative legislature",
          "Elimination of judicial review in appellate courts",
        ],
        correctIndex: 0,
        explanation: "Montesquieu advocated separating political authority into three independent branches with checks and balances to prevent tyranny.",
        difficulty: "Core",
      },
      {
        question: `What economic and social development triggered the rapid urbanization and shift to mechanized factory production in 18th-century Britain?`,
        options: [
          "The Industrial Revolution fueled by steam power and textile mechanization",
          "The agrarian Enclosure Acts returning workers to farming",
          "The feudal guild restrictions against technological patents",
          "The Dutch Golden Age overseas trading embargo",
        ],
        correctIndex: 0,
        explanation: "The Industrial Revolution transformed production through the steam engine, iron smelting, and mechanized textile mills.",
        difficulty: "Core",
      },
    ];
  }

  if (s.includes("psych") || s.includes("neuro") || s.includes("cognit")) {
    return [
      {
        question: `In Psychology (${subjectName}), which brain structure located in the medial temporal lobe is critical for consolidating declarative memories from short-term to long-term storage?`,
        options: [
          "Hippocampus",
          "Amygdala",
          "Cerebellum",
          "Medulla oblongata",
        ],
        correctIndex: 0,
        explanation: "The hippocampus is essential for forming and consolidating episodic and semantic declarative memories.",
        difficulty: "Core",
      },
      {
        question: `In classical conditioning, what term describes the learned response to a previously neutral stimulus after repeated pairing with an unconditioned stimulus?`,
        options: [
          "Conditioned Response (CR)",
          "Unconditioned Reflex (UR)",
          "Operant Reinforcement",
          "Spontaneous Habituation",
        ],
        correctIndex: 0,
        explanation: "In Pavlovian conditioning, the learned behavioral reaction to a conditioned stimulus is the conditioned response.",
        difficulty: "Core",
      },
      {
        question: `Which cognitive heuristic refers to the tendency to rely heavily on the first piece of information encountered when making estimates?`,
        options: [
          "Anchoring and adjustment heuristic",
          "Availability heuristic",
          "Representativeness heuristic",
          "Confirmation bias",
        ],
        correctIndex: 0,
        explanation: "Anchoring bias occurs when initial numbers or information disproportionately influence subsequent judgments.",
        difficulty: "Applied",
      },
    ];
  }

  // Universal high-yield subject questions synthesized for any subject
  return [
    {
      question: `In the academic study of ${subjectName}, which methodology is essential for establishing validity in foundational claims?`,
      options: [
        "Formulating falsifiable hypotheses and verifying against empirical observations",
        "Accepting initial assumptions without testing boundary edge cases",
        "Relying solely on subjective consensus without repeatable verification",
        "Rejecting counter-examples that conflict with preliminary intuition",
      ],
      correctIndex: 0,
      explanation: `Rigorous academic inquiry in ${subjectName} requires empirical verification, falsifiable models, and consistency checks across boundary conditions.`,
      difficulty: "Core",
    },
    {
      question: `When analyzing key theoretical models in ${subjectName}, what defines a primary governing invariant?`,
      options: [
        "A foundational condition or property that remains conserved across state transitions",
        "A cosmetic formatting convention for research presentations",
        "A random variable altered arbitrarily during calculations",
        "A temporary simplification discarded in advanced derivations",
      ],
      correctIndex: 0,
      explanation: `An invariant is a governing property or conservation law that holds true throughout transformations, providing proof stability in ${subjectName}.`,
      difficulty: "Applied",
    },
    {
      question: `Which critical approach prevents systematic errors when tackling multi-variable synthesis problems in ${subjectName}?`,
      options: [
        "Decomposing the problem into decoupled sub-components and verifying boundary constraints",
        "Combining all variables into a single unconstrained heuristic guess",
        "Disregarding secondary variables without checking sensitivity bounds",
        "Applying intermediate formulas without confirming prerequisite domain assumptions",
      ],
      correctIndex: 0,
      explanation: `System decomposition and verifying prerequisite assumptions prevents calculation cascading errors in ${subjectName}.`,
      difficulty: "Synthesis",
    },
    {
      question: `How does active synthesis and retrieval practice compare to passive rereading when mastering ${subjectName}?`,
      options: [
        "Active retrieval strengthens neural memory pathways and reveals conceptual blind spots",
        "Passive rereading guarantees long-term retention without effortful recall",
        "Retrieval practice only benefits superficial memorization of terminology",
        "Both methods produce identical assessment outcomes across technical exams",
      ],
      correctIndex: 0,
      explanation: `Active problem-solving and retrieval testing force cognitive reconstruction, building durable understanding for ${subjectName}.`,
      difficulty: "Core",
    },
  ];
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API 1: Scout AI Subject Agent for Insights, Task Breakdown & Study Brief
  app.post("/api/ai/subject-insights", async (req, res) => {
    const { subjectName, assignedDay, dueDate, currentTopics } = req.body || {};
    if (!subjectName) {
      res.status(400).json({ error: "subjectName is required" });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.json(
        buildFallbackSubjectInsights(
          subjectName,
          assignedDay || "Monday",
          dueDate || "2026-10-18"
        )
      );
      return;
    }

    try {
      const prompt = `You are Scout, an expert university academic study coach. Generate a rigorous, practical, high-yield academic study brief and actionable single-day task breakdown for the subject "${subjectName}", scheduled exclusively on ${assignedDay || "its dedicated study day"} with an upcoming deadline on ${dueDate || "soon"}. ${currentTopics ? `Specific syllabus topics to focus on: ${currentTopics}.` : ""}
Provide concrete, domain-specific guidance testing actual subject material and technical concepts. Do NOT invent random course codes. Display only the subject name.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
        config: {
          systemInstruction:
            "You are Scout AI Study Coach. Provide rigorous, concrete academic guidance tailored specifically to the subject domain. Keep explanations crisp, practical, and actionable. Never invent course codes like CRS-890.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overview: {
                type: Type.STRING,
                description: "2-sentence rigorous academic overview of what to focus on in this subject.",
              },
              keyConcepts: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3 specific domain concepts, theorems, or frameworks.",
              },
              examPitfall: {
                type: Type.STRING,
                description: "1 common exam pitfall in this subject and how to avoid it.",
              },
              studyStrategy: {
                type: Type.STRING,
                description: "Concrete single-day study execution strategy for this subject.",
              },
              recommendedTasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    priority: { type: Type.STRING, description: "High, Medium, or Low" },
                    estimatedMinutes: { type: Type.INTEGER },
                    category: { type: Type.STRING },
                  },
                  required: ["title", "priority", "estimatedMinutes", "category"],
                },
              },
            },
            required: [
              "overview",
              "keyConcepts",
              "examPitfall",
              "studyStrategy",
              "recommendedTasks",
            ],
          },
        },
      });

      const rawText = response.text;
      if (!rawText) {
        res.json(
          buildFallbackSubjectInsights(
            subjectName,
            assignedDay || "Monday",
            dueDate || "2026-10-18"
          )
        );
        return;
      }

      res.json(JSON.parse(rawText.trim()));
    } catch (error) {
      console.error("AI subject insights error, using fallback:", error);
      res.json(
        buildFallbackSubjectInsights(
          subjectName,
          assignedDay || "Monday",
          dueDate || "2026-10-18"
        )
      );
    }
  });

  // API 2: Scout AI Interactive Study Coach Chat Endpoint
  app.post("/api/ai/scout-chat", async (req, res) => {
    const { subjectName, userMessage, keyConcepts, lang } = req.body || {};
    if (!subjectName || !userMessage) {
      res.status(400).json({ error: "subjectName and userMessage are required" });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      // Intelligent fallback coach advice based on user question and subject
      const q = userMessage.toLowerCase();
      let reply = `In ${subjectName}, focus on active retrieval and testing core principles.`;
      if (q.includes("exam") || q.includes("midterm") || q.includes("test")) {
        reply = `For ${subjectName} exam prep: 1) Build a 1-page formula & definition cheat sheet from memory. 2) Solve 4 timed past exam questions. 3) Scrutinize all boundary edge-cases before submitting calculations.`;
      } else if (q.includes("plan") || q.includes("schedule") || q.includes("hour")) {
        reply = `For your dedicated ${subjectName} study block: Spend the first 25 minutes on deep conceptual synthesis, take a 5-minute breather, then spend 50 minutes solving progressive problem sets, ending with a 15-minute active recall self-quiz.`;
      } else if (q.includes("explain") || q.includes("concept") || q.includes("simple")) {
        reply = `To understand core concepts in ${subjectName}: Start from first principles. Ask yourself: "What is the governing invariant here, and what happens if I test extreme boundary values (zero, infinity, negative)?"`;
      } else {
        reply = `Great inquiry regarding ${subjectName}! Breaking this down into high-yield components: First, isolate the foundational definition. Second, map out how this connects to your upcoming assessment problems. Third, solve 2 practice problems by hand without looking at solutions.`;
      }
      res.json({ reply });
      return;
    }

    try {
      const languageInstruction =
        lang === "hi"
          ? "Respond in clear, natural Hindi (हिन्दी)."
          : lang === "te"
          ? "Respond in clear, natural Telugu (తెలుగు)."
          : "Respond in English.";

      const prompt = `You are Scout, an expert, encouraging university academic study coach.
The student is studying the subject: "${subjectName}".
${Array.isArray(keyConcepts) && keyConcepts.length > 0 ? `Core topics include: ${keyConcepts.join(", ")}.` : ""}
Student Question / Topic: "${userMessage}".
${languageInstruction}
Provide crisp, rigorous, and highly actionable academic guidance. Break down complex ideas into clear steps or mnemonic models. Do NOT use course codes like CRS-890. Keep answer under 160 words.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
        config: {
          systemInstruction:
            "You are Scout AI Study Coach. Provide rigorous, encouraging, high-yield academic study guidance. Always display only the subject name, never course codes.",
        },
      });

      const reply = response.text || `In ${subjectName}, active problem solving is key to mastering this concept.`;
      res.json({ reply: reply.trim() });
    } catch (err) {
      console.error("Scout chat error, using fallback:", err);
      res.json({
        reply: `In ${subjectName}, review foundational definitions and verify your work against practice problem solutions.`,
      });
    }
  });

  // API 3: AI Quiz Generator — tests actual subject material and never repeats generic questions
  app.post("/api/ai/subject-quiz", async (req, res) => {
    const { subjectName, keyConcepts, lang, existingQuestionTexts } = req.body || {};
    if (!subjectName) {
      res.status(400).json({ error: "subjectName is required" });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.json({
        questions: buildFallbackQuizQuestions(subjectName, lang),
      });
      return;
    }

    try {
      const languageInstruction =
        lang === "hi"
          ? "Generate the question, options, and explanation in Hindi (हिन्दी)."
          : lang === "te"
          ? "Generate the question, options, and explanation in Telugu (తెలుగు)."
          : "Generate in English.";

      const prompt = `Generate 5 challenging, brand-new multiple-choice questions testing actual technical and conceptual domain knowledge of the subject "${subjectName}".
${languageInstruction}
${Array.isArray(keyConcepts) && keyConcepts.length > 0 ? `Incorporate these concepts: ${keyConcepts.join("; ")}.` : ""}
${Array.isArray(existingQuestionTexts) && existingQuestionTexts.length > 0 ? `DO NOT duplicate or ask questions similar to these existing ones: ${existingQuestionTexts.slice(0, 5).join(" | ")}.` : ""}
CRITICAL REQUIREMENTS:
- DO NOT ask generic questions about "how to study" or "why study one day" or "retention methods".
- Every question must test ACTUAL subject knowledge (e.g. if Mathematics, test calculus/algebra formulas and theorems; if Operating Systems, test scheduling/virtual memory; if Biology, test genetics/enzymes; if History, test historical events/treaties; if Chemistry, test reaction kinetics/bonding).
- Never mention course codes like "CRS-890". Display ONLY the subject name "${subjectName}".
- Each question must have 4 distinct options, the 0-based index of the correct answer, a clear educational explanation, and a difficulty label (Core, Applied, or Synthesis).`;

      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
        config: {
          systemInstruction:
            "You are an expert university professor creating rigorous, challenging multiple-choice questions that test actual subject matter knowledge. Never generate meta-questions about study tips or course codes.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                    difficulty: { type: Type.STRING },
                  },
                  required: [
                    "question",
                    "options",
                    "correctIndex",
                    "explanation",
                    "difficulty",
                  ],
                },
              },
            },
            required: ["questions"],
          },
        },
      });

      const rawText = response.text;
      if (!rawText) {
        res.json({
          questions: buildFallbackQuizQuestions(subjectName, lang),
        });
        return;
      }

      res.json(JSON.parse(rawText.trim()));
    } catch (error) {
      console.error("AI quiz generation error, using fallback:", error);
      res.json({
        questions: buildFallbackQuizQuestions(subjectName, lang),
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(
      `MyStudyLife server listening on http://localhost:${PORT}`
    );
  });
}

startServer();
