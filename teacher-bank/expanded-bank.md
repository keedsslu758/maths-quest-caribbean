# Teacher catalogue

Apply expand-bank.sql after teacher-bank.sql. The 9,800 additional draft items live only in the private database. Include mqc_private in backups. The earlier archive covers the original 140 items only. Restore the new items from the database backup with the same grade and slot values. Never renumber assigned items. Slots 1–20 per grade are reserved for the original set. Higher slots are stable storage identifiers. Each item uses num for its display position within the standard.

Teachers load a grade, choose a standard, inspect the keys and confirm review before publishing. The service checks class ownership and requires a review acknowledgement for draft questions. Confirm mathematical accuracy, standard, age suitability and cognitive level. The structural checks alone cannot certify those. Some prompts require oral support.

Run verify-expanded.sql as a rollback test on an installation with two teachers and a pupil.