# TokenWise – Engineering Retrospective

## 1. What was the hardest bug you encountered, and how did you find it?

The hardest bug I encountered was the production API connection failure that displayed a `Failed to fetch` message in the Smart Workload Intake feature.

The feature worked during local development, but after deploying the frontend and backend separately, the production frontend could not communicate successfully with the backend. This made debugging more challenging because the issue was not necessarily in the workload parsing logic itself.

I investigated the frontend API request and checked the production backend URL. I also verified that the backend service was running through its public health and root endpoints. After that, I reviewed the backend CORS configuration and the allowed frontend origin.

The issue was addressed by configuring the production frontend origin in the Render environment variables and allowing the backend to accept requests from the deployed Vercel application. After the service redeployed, I tested Smart Workload Intake again and confirmed that the request worked.

This experience taught me that successful local integration does not guarantee successful production integration. Environment variables, CORS policies, deployment settings, and API URLs must all be checked independently.

## 2. What decision did you reverse during development, and why?

One important implementation decision was how to handle natural-language workload descriptions.

Initially, the product concept involved using an external AI model to understand workload descriptions. However, I decided to implement deterministic, rule-based parsing for the current Smart Workload Intake endpoint instead.

I made this decision because the first version needed predictable behavior without requiring an external model API key, additional inference costs, or unpredictable response latency.

The deterministic parser extracts supported details such as model names, providers, monthly request counts, input tokens, output tokens, and optimization preferences.

This approach made the current implementation easier to test and reduced external dependencies. However, it also introduced a limitation: unusual or ambiguous descriptions may not be interpreted correctly.

I learned that adding an LLM to a product does not automatically make every component better. A deterministic implementation can be more appropriate when the expected output is structured and the rules are known.

In a future version, I would evaluate an optional LLM-based fallback for descriptions that the deterministic parser cannot confidently understand.

## 3. How did your workload intake logic evolve, and what happened with difficult inputs?

The Smart Workload Intake feature evolved from a basic input experience into a backend-connected workload parsing workflow.

The frontend accepts a natural-language description, sends it to the Express API, and displays the structured information returned by the backend.

During implementation, I worked on extracting model names, provider information, monthly request counts, input tokens, output tokens, and quality or cost preferences.

I also considered variations in user input, such as abbreviated token quantities using `k` notation and descriptions where optional usage information is missing.

For example, a description containing 50k monthly requests, 2,000 input tokens, and 500 output tokens should be interpreted consistently.

I added validation and safe defaults for supported missing fields, along with tests for valid and invalid parser outputs.

The current parser is deterministic rather than an LLM prompt-based implementation. Therefore, it does not have an evolving LLM prompt history or model-generated output schema.

A remaining improvement would be better handling of ambiguous model names, unsupported formats, and conflicting information in longer descriptions.

## 4. How did you use AI coding tools, and what was one mistake you caught?

I used AI coding assistance during development to understand implementation problems, review code, debug errors, and accelerate the creation of React components and backend functionality.

AI assistance was particularly useful when working through API integration, TypeScript issues, validation logic, and deployment configuration.

However, I did not treat generated suggestions as automatically correct. I checked the resulting code, ran build commands, executed backend tests, and verified the application in the browser.

One important issue I learned to watch for was frontend-backend integration mismatch. Even when the frontend code and backend endpoint appeared correct individually, deployment configuration such as the API URL and CORS origin could still prevent communication.

I also learned that AI-generated implementations need to be checked against actual project requirements. A feature can look complete in the interface without having the required backend behavior or test coverage.

My approach is to use AI as a development assistant while keeping responsibility for understanding, testing, and verifying the final implementation.

## 5. Self-rating across engineering skills

| Skill | Rating (1–10) | Reason |
|---|---:|---|
| Discipline | 7 | Worked consistently across five development days. |
| Code Quality | 7 | Used TypeScript, backend validation, modular components, and automated tests. |
| Design | 7 | Built a consistent dark-themed dashboard with multiple sections. |
| Problem Solving | 7 | Debugged API integration and deployment configuration issues. |
| Product Thinking | 7 | Focused on workload analysis, model comparisons, and potential cost savings. |

### Final Reflection

Building TokenWise helped me understand the development process beyond writing frontend code. I worked on frontend architecture, backend APIs, validation, testing, deployment, and production debugging.

The project also showed me the importance of honest implementation claims. The current application uses deterministic parsing, and its scaling assumptions and pricing accuracy need further verification.

My next goal is to improve automated cost-engine coverage, strengthen documentation, and make the application more reliable for real developers and engineering teams.

