# Security Specification - Lumina Study Hub

## Data Invariants
1. **Note Integrity**: A note must have an ownerId that matches the creator.
2. **Assignment Integrity**: Deadlines must be in the future (relative to creation) or valid dates.
3. **Task Linkage**: Sub-tasks for assignments must either be standalone or link to a valid assignment the user owns.
4. **Flashcard Isolation**: Flashcards must belong to a set owned by the user.
5. **Collaboration**: If a resource is shared, the user in the `sharedWith` list can read it.

## The "Dirty Dozen" Payloads (Denial Expected)
1. **Identity Spoof**: `create note` with `ownerId` set to a different UID.
2. **Ghost Field**: `create assignment` with `isVerified: true` (not in schema).
3. **ID Poisoning**: `get note` with ID `../forbidden_collection/doc`.
4. **Anonymous Write**: Attempt to `create task` while not signed in.
5. **PII Leak**: Attempt to `list /users` as a stranger.
6. **State Shortcut**: `update assignment` setting status to `completed` without being the owner.
7. **Resource Exhaustion**: `create note` with 2MB title string.
8. **Orphaned Task**: `create task` linked to an `assignmentId` that doesn't exist.
9. **Flashcard Set Takeover**: `update flashcardSet` changing `ownerId`.
10. **Shadow Share**: Adding a UID to `sharedWith` that isn't the owner or existing collaborator.
11. **Timestamp Spoof**: `create note` with `createdAt` set to a date in the past (must use `request.time`).
12. **Malicious Collaboration**: `read note` shared with me using a query that omits the collaborator filter (rule must enforce secure list).

## Test Runner Plan
I will implement `firestore.rules` and verify these via manual logic check first, then write the rules.
