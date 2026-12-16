// A short, reproducible check for each project. Keep observations separate from proposed tests.
type Review = { question: string; check: string; label: string; path: string };
export const reviews: Record<string, Review> = {
  'end-to-end-devops-pipeline': {
    question: 'Can the seed job succeed without writing data?',
    check:
      'Follow the MongoDB command to the shell fallback. A zero exit code can hide an error. Query the expected record before marking the release ready.',
    label: 'Inspect seed-job.yaml',
    path: 'blob/main/k8s/k8s/mongo/seed-job.yaml',
  },
  cityfix: {
    question: 'Can two collectors claim the same pickup?',
    check:
      'Find the competing acceptance requests in the API tests. Check the conflict response and verify that the first collector keeps the assignment.',
    label: 'Read the pickup tests',
    path: 'blob/main/backend/tests/test_citycycle.py',
  },
  darsak: {
    question: 'Where does access control happen?',
    check:
      'Trace an enrollment from the Next.js application to Supabase. Compare what the interface hides with the records the database permits a student to read.',
    label: 'Open the architecture guide',
    path: 'blob/main/docs/ARCHITECTURE.md',
  },
  'road-to-my-own-shell': {
    question: 'Where does command output go?',
    check:
      'Trace the file descriptor used by echo hello > note.txt. Then run pwd. The second command should print to the terminal again.',
    label: 'Trace micro_shell.c',
    path: 'blob/main/micro_shell.c',
  },
  'smart-attendance-system': {
    question: 'What does the dashboard prove?',
    check:
      'Start at the application entry point. Follow the interface and camera paths separately. The dashboard capture demonstrates the interface, while the model evaluation requires labeled frames.',
    label: 'Open main.py',
    path: 'blob/main/main.py',
  },
  'warsha-hub': {
    question: 'Should a name change affect a recommendation?',
    check:
      'Compare how the Trie retrieves names with how the graph represents relationships. Rename a test account, then check both prefixes and the existing connections.',
    label: 'Review the algorithms',
    path: 'blob/main/README.md',
  },
  'virtual-meetings-system': {
    question: 'Where does the menu hand off control?',
    check:
      'Start at main.cpp and follow VMS() into the program loop. Trace one event type from selection to creation and storage.',
    label: 'Inspect the entry point',
    path: 'blob/main/main.cpp',
  },
  'customer-complaint-analyzer': {
    question: 'Can a correct category still lead to a bad reply?',
    check:
      'Use two complaints with the same request and different levels of urgency. Review the intent label, sentiment and generated wording separately before sending a response.',
    label: 'Read the workflow',
    path: 'blob/main/README.md',
  },
  'fifa-career-mode-ai-assistant': {
    question: 'Does the app run the evaluated match model?',
    check:
      'The app’s MatchPredictor simulates scores with team strengths and randomness. The evaluation table below describes separate modeling experiments. Those metrics do not validate this simulator.',
    label: 'Inspect the simulator',
    path: 'blob/main/FIFA-APP/models/match_predictor.py',
  },
  taxiflow: {
    question: 'How would you verify the ONNX export?',
    check:
      'Compare the original and exported predictions on identical preprocessed trips. The public repository currently lacks the implementation, so this comparison cannot be reproduced from it.',
    label: 'Read the source availability note',
    path: '#public-source-status',
  },
  'rv32i-minios': {
    question: 'What happens before the first context switch?',
    check:
      'Compare the waiting times for three CPU bursts in the scheduling exercise. The simulation runs in your browser. The miniOS remains in development.',
    label: 'Read the scheduling exercise',
    path: '/blog/scheduling-toward-a-minios/',
  },
};
