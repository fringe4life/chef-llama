# Reviewer model availability

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/factory.md#decided](../factory.md#decided)

## Decision

- **Reviewer model availability:** official Automations docs say “You can select which model the cloud agent uses for your automation” ([Automations](https://cursor.com/docs/cloud-agent/automations)). The Grok 4.6 help page lists it as available in Automations ([help](https://cursor.com/help/models-and-usage/grok-4-6)). On Premium, **Fast is the default** speed tier and must be turned **off**. Effort **medium** must be set explicitly (named-model default is **high**). Confirm the **web** picker at cursor.com/automations when first wired; if medium is missing, pick Grok 4.6 standard at the lowest offered effort and record the gap — do not silently fall back to Composer 2.5 without OK.
