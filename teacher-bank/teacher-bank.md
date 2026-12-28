# OECS Bloom’s bank

In Teacher Dashboard, expand **Assign from the OECS Bloom’s bank** below Published assignments. Load a grade, tick questions and publish them to your class. The due date is informational. Students can save drafts, submit once and check teacher feedback in My teacher assignments. Ask pupils to show oral or paper work to the teacher. Teachers use Review work to enter a total out of the selected question count. These marks stay with the assignment, separate from auto-scored practice.

## Operations

The original Word-compatible document contains answer keys. The repository stores it and the imported questions together in oecs-k6.enc. Never serve a decrypted copy from GitHub Pages or place secrets in the client. The encrypted file is base64 of a 12-byte IV, AES-256-GCM ciphertext and a 16-byte authentication tag. The private archive table holds the hex key indexed by SHA-256 of the decoded file. Keep a secure database backup including mqc_private. Only an authorised database operator should recover the archive.

On a new installation apply teacher-bank.sql once after the classroom schema. Restore the private archive and item tables from the backup. Each decrypted JSON payload has filename, original (base64 bytes), and items. Each item maps to grade, num and the complete item JSON in mqc_private.bloom_items. Never replace items used in existing assignments without versioning.

The rollback test in verify-bloom.sql requires a class with a pupil and another class with a different teacher. Run it as a database operator in a test transaction. No messages are sent.
