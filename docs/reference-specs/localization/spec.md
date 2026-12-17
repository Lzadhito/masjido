# localization Specification

## Purpose

Makes the interface and place information usable in English first and Korean second, so tourists and residents can both use the app, and so more languages can be added later.

## Requirements

### Requirement: English and Korean interface
The system SHALL provide the full interface and place text in English and Korean. English SHALL be the default.

#### Scenario: First visit
- **WHEN** a visitor opens the app with no language chosen
- **THEN** the interface is in English

#### Scenario: Switch language
- **WHEN** the visitor switches to Korean
- **THEN** all interface text and place text change to Korean

### Requirement: Language choice persists
The system SHALL keep the visitor's language choice for later visits on the same device.

#### Scenario: Return visit
- **GIVEN** the visitor previously chose Korean
- **WHEN** they open the app again
- **THEN** it opens in Korean

### Requirement: Missing translation falls back to English
The system SHALL show the English text when a Korean text is missing, rather than an empty or technical value.

#### Scenario: Place without Korean address
- **WHEN** a place has no Korean address and the visitor uses Korean
- **THEN** the English address is shown

### Requirement: Ready for more languages
The system SHALL allow another language to be added by providing its texts, without changing how places are shown.

#### Scenario: Language added later
- **WHEN** texts for a new language are provided
- **THEN** that language becomes selectable without changes to list, filter or place page behavior
