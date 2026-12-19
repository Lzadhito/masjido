## ADDED Requirements

### Requirement: Multi-faith prayer room category
The system SHALL have a `prayer-room` category for prayer rooms open to any religion, separate from `musalla`. It SHALL NOT take a halal level.

#### Scenario: Airport prayer room
- **WHEN** an admin saves an airport multi-faith room with category `prayer-room`
- **THEN** it is stored and shown as a prayer room, not a musalla

### Requirement: Filter groups from data
Each category SHALL belong to one filter group. A filter group SHALL have a label in English and optionally Korean. Masjid and musalla SHALL share the group `prayer`.

#### Scenario: Merged chip
- **WHEN** the app lists filter groups
- **THEN** it gets "Mosques & Musallas" covering masjid and musalla, and one group each for prayer room, restaurant and mart

### Requirement: Structured opening hours
A place MAY have opening hours per weekday, as one or more time ranges, or "24h". A range whose end is before its start SHALL run past midnight. A day with no range SHALL mean closed. Hours SHALL be evaluated in Asia/Seoul time.

#### Scenario: Open now
- **GIVEN** hours `mon-sun 05:00-22:00`
- **WHEN** it is 21:00 in Seoul and the phone's clock is set to another time zone
- **THEN** the place is open and closes at 22:00

#### Scenario: Past midnight
- **GIVEN** hours `fri 18:00-02:00`
- **WHEN** it is 01:00 on Saturday in Seoul
- **THEN** the place is open

#### Scenario: No hours
- **WHEN** a place has no opening hours
- **THEN** its open state is unknown, not closed

### Requirement: Hours note
A place MAY have a free-text hours note per language for exceptions. The note SHALL fall back to English when Korean is missing.

#### Scenario: Old free-text hours
- **WHEN** the migration runs on a place whose `hours` was "Weekdays only"
- **THEN** its hours note in English is "Weekdays only"

### Requirement: Jumu'ah times
A masjid or musalla MAY list one or more Jumu'ah times. Other categories SHALL be rejected.

#### Scenario: Two khutbahs
- **WHEN** an admin saves a masjid with Jumu'ah `13:00, 14:30`
- **THEN** both times are stored in order

#### Scenario: Restaurant with Jumu'ah
- **WHEN** a restaurant is saved with a Jumu'ah time
- **THEN** it is rejected with "Jumu'ah only applies to masjid and musalla"

### Requirement: Manual prayer times
A masjid MAY store its own time for any of the five prayers, with the date they were last updated. A prayer without a manual time SHALL fall back to the calculated time.

#### Scenario: Partial override
- **WHEN** a masjid stores only Isha `20:30`
- **THEN** Isha shows 20:30 and the other four come from calculation

#### Scenario: Invalid time
- **WHEN** a moderator enters `25:00` for Fajr
- **THEN** it is rejected with "Use HH:MM, 00:00 to 23:59"

### Requirement: Masjid ownership
A masjid MAY have ownership `waqf` or `owned`. No other value and no other category SHALL be accepted.

#### Scenario: Owned building
- **WHEN** an admin sets ownership `owned` on a masjid
- **THEN** it is stored and labelled "Owned building" in English

#### Scenario: Unknown value
- **WHEN** ownership `rented` is saved
- **THEN** it is rejected

### Requirement: Nearest station
A place MAY have a nearest-station text per language. Korean SHALL fall back to English when missing.

#### Scenario: Station shown
- **WHEN** a place has station "Itaewon Station, exit 3"
- **THEN** that text is part of the place data in English, with Korean falling back to English

### Requirement: Sheet import of new fields
The CSV importer SHALL read `hours` in the form `mon-fri 09:00-18:00; sat 10:00-15:00` or `24h`, and the columns `hours_note_en`, `jumuah`, `ownership`, `station_en`, `station_ko`. It SHALL report the line number for any value it cannot read and import no row with an error.

#### Scenario: Unreadable hours
- **WHEN** line 7 has hours `9 to 6`
- **THEN** the import reports "Line 7: hours must look like mon-fri 09:00-18:00"
