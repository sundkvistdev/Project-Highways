# Project Highways Package Format

### Types

Definitions can have types.

### Human-readable text

Is to be defined in a language definition file. Where a text is needed, use the relevant translation key. For quick tests, enter your text directly, which is shown directly if it isn't a valid key as a fallback.

### Templates

Defining a template

```json
{
	"type": "project_highways:simple_definition"
}
```

### Identifiers

This is an identifier to a defined object (via JSON)

Examples:

```json
{
	"type": "project_highways:example_type", // <- This is an identifier.
	"template": "project_highways:example_template" // <- This is also an identifier.
}
```
