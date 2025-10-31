flowchart TD
  A[Start] --> B[Sign in or Sign up]
  B --> C[Protected Dashboard]
  C --> D[Select Course]
  D --> E[Select Assignment]
  E --> F[Open Code Editor]
  F --> G[Submit Code]
  G --> H[API Submit Endpoint]
  H --> I[Save Submission to DB]
  I --> J[Trigger Test Job]
  J --> K[Run Tests and Update Results]
  K --> L[Award Points]
  L --> M[Update Dashboard]
  M --> C