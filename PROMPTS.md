# Prompts and Workload Intake

## Current Implementation

TokenWise currently uses a rule-based workload intake parser.

It extracts information from user descriptions using predefined parsing rules. It does not currently depend on a live LLM API call.

## Information Collected
- Workload name
- AI provider and model
- Monthly request volume
- Input token estimate
- Output token estimate
- Quality preference

## Example Input

Customer support workload using Claude Sonnet 4.5, 50k monthly requests, 2000 input tokens and 500 output tokens. Cheapest option that works.

## Expected Parsing Behaviour
The parser attempts to identify:
- Anthropic as the provider
- Claude Sonnet 4.5 as the model
- 50,000 monthly requests
- 2,000 input tokens
- 500 output tokens
- Cost-focused quality preference

## Limitations
Natural-language parsing depends on supported patterns. Ambiguous or unusual descriptions may require user correction.

## Future Improvements
- Better handling of ambiguous model names.
- More flexible token-volume extraction.
- Optional LLM-assisted parsing.
- Additional validation and error handling.
