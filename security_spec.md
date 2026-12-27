# Security Specification — ระบบบันทึกข้อมูล (Data Entry & Database)

## 1. Data Invariants
1. Every document in `/entries/{entryId}` MUST have an `ownerId` strictly matching `request.auth.uid`.
2. Unauthenticated users and users without verified email (`request.auth.token.email_verified != true`) MUST be denied all reads and writes.
3. Users may ONLY `get`, `list`, `create`, `update`, and `delete` their own documents (`resource.data.ownerId == request.auth.uid`). No blanket reads are allowed.
4. `fullName` must be a non-empty string between 1 and 120 characters.
5. `phone` must be a string up to 30 characters matching `^[0-9+\-\s()]*$`.
6. `email` must be a string up to 120 characters (empty string or valid email format).
7. `category` must strictly be one of `['ทั่วไป', 'ลูกค้า', 'งาน', 'การเงิน', 'อื่นๆ']`.
8. `status` must strictly be one of `['รอดำเนินการ', 'กำลังดำเนินการ', 'เสร็จสิ้น']`.
9. `amount` must be a number `>= 0` and `<= 1000000000`.
10. `note` must be a string up to 1000 characters.
11. `createdAt` and `updatedAt` MUST equal `request.time` on create; `createdAt` and `ownerId` are immutable on update, and `updatedAt` MUST equal `request.time` on update.
12. All document IDs (`entryId`) must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.

## 2. The "Dirty Dozen" Payloads (Attack Scenarios)
1. **Identity Spoofing (Create):** Creating an entry with `ownerId: "victim-uid"` while authenticated as `"attacker-uid"`. -> Expected: `PERMISSION_DENIED`.
2. **Unverified Email Bypass:** Creating or reading an entry with `request.auth.token.email_verified: false`. -> Expected: `PERMISSION_DENIED`.
3. **Shadow Field Injection (Create):** Including extra field `isAdmin: true` in create payload. -> Expected: `PERMISSION_DENIED`.
4. **Shadow Field Injection (Update):** Including extra field `isVerified: true` in update payload. -> Expected: `PERMISSION_DENIED`.
5. **Cross-User Read (Get):** Reading `/entries/victimEntry` while authenticated as `"attacker-uid"`. -> Expected: `PERMISSION_DENIED`.
6. **Cross-User List (Blanket Query):** Running `collection('entries')` without `where('ownerId', '==', uid)`. -> Expected: `PERMISSION_DENIED`.
7. **Immutable Owner Tampering:** Updating `ownerId` on an existing entry to another UID. -> Expected: `PERMISSION_DENIED`.
8. **Immutable CreatedAt Tampering:** Updating `createdAt` to a different timestamp. -> Expected: `PERMISSION_DENIED`.
9. **Client Timestamp Forgery:** Submitting `createdAt: "2020-01-01T00:00:00Z"` instead of server timestamp. -> Expected: `PERMISSION_DENIED`.
10. **Enum / Status Poisoning:** Setting `category: "admin"` or `status: "hacked"`. -> Expected: `PERMISSION_DENIED`.
11. **Oversized String Poisoning (DoW):** Sending a 5,000-character `note` or 500-character `fullName`. -> Expected: `PERMISSION_DENIED`.
12. **Negative Amount / Type Poisoning:** Sending `amount: -500` or `amount: "100"` (string instead of number). -> Expected: `PERMISSION_DENIED`.
