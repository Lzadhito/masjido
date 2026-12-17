# place-discovery Specification

## Purpose

Lets any visitor, without logging in, find a masjid, musalla, halal restaurant or halal mart, judge how current its information is, and flag wrong information.

## Requirements

### Requirement: Browse places as a list
The system SHALL show all published places as a mobile-first list. Each item SHALL show the name, category, area and, where applicable, halal status.

#### Scenario: Visitor opens the list
- **WHEN** a visitor opens the home page
- **THEN** the list of places is shown with name, category, area and halal status where applicable

### Requirement: Filter by category
The system SHALL let the visitor filter the list by category. Categories SHALL come from data, not from fixed lists in the interface.

#### Scenario: Filter to one category
- **WHEN** the visitor selects "Masjid"
- **THEN** only masjids are listed

#### Scenario: Clear the filter
- **WHEN** the visitor clears the category filter
- **THEN** all places are listed again

### Requirement: Search by name or area
The system SHALL let the visitor search by place name or area in English or Korean. Matching SHALL ignore letter case and work regardless of the interface language.

#### Scenario: English search for a Korean-named place
- **GIVEN** a place whose English name is "Seoul Central Masjid" and Korean name is "서울중앙성원"
- **WHEN** the visitor searches "central" or "서울중앙"
- **THEN** that place is listed

#### Scenario: Search with no result
- **WHEN** the visitor searches for text that matches no place
- **THEN** an empty-result message is shown

### Requirement: Place page
The system SHALL show a page per place with name, category, address, contact, opening hours, halal status where applicable, access notes and a last-verified badge.

#### Scenario: Open a place
- **WHEN** the visitor selects a place in the list
- **THEN** the place page shows all available fields, and omits fields that have no value

#### Scenario: Unknown place
- **WHEN** the visitor opens the page of a place that does not exist
- **THEN** a not-found message is shown with a link back to the list

### Requirement: Halal status from a configurable list
The system SHALL take halal status levels from a separate list of levels, each with an identifier, labels in every supported language and a display order. A place SHALL reference exactly one level by identifier. Masjids and musallas SHALL have no halal status.

#### Scenario: Level label shown in the visitor's language
- **GIVEN** a restaurant with the level "certified"
- **WHEN** the visitor views it in Korean
- **THEN** the Korean label of that level is shown

#### Scenario: Level renamed
- **WHEN** the label of a level is changed in the list
- **THEN** every place with that level shows the new label without any place being edited

### Requirement: Freshness shown on every place
The system SHALL show on every place when its information was last verified and by whom.

#### Scenario: Verified place
- **GIVEN** a place verified on a given date by a named verifier
- **WHEN** the visitor views the place
- **THEN** the badge shows the date and the verifier

#### Scenario: Never verified
- **GIVEN** a place with no verification record
- **WHEN** the visitor views the place
- **THEN** the badge states that it has not been verified

### Requirement: Practical access notes
The system SHALL show the access notes of a place, such as a locked door and when it opens, in a visible position on the place page.

#### Scenario: Place with access notes
- **WHEN** the visitor views a place that has access notes
- **THEN** the notes are visible without extra taps

### Requirement: Masjid community section placeholder
The system SHALL reserve a section on masjid pages for community information (services, classes, events, contacts), so that later phases can fill it.

#### Scenario: Masjid with no community information
- **WHEN** the visitor views a masjid that has no community information
- **THEN** the page shows no empty or broken section

### Requirement: Open in a map app
The system SHALL offer buttons to open a place in Naver Map, Kakao Map and Google Maps for directions.

#### Scenario: Open directions
- **WHEN** the visitor taps one of the three buttons
- **THEN** that map app or its web page opens with the place as destination

### Requirement: Report outdated information without saving
The system SHALL offer a report-outdated-information button on every place, usable without login. Until reports are stored, the system SHALL tell the visitor that reporting is not yet available and SHALL NOT state that a report was sent.

#### Scenario: Visitor taps report
- **WHEN** the visitor taps the report button
- **THEN** a message says reports will open soon, and nothing is claimed as sent

### Requirement: Order by distance with Near me
The system SHALL offer a Near me button. When the visitor allows location, the list SHALL be ordered nearest first and each card SHALL show its distance. Distance SHALL be worked out on the visitor's device.

#### Scenario: Location allowed
- **WHEN** the visitor taps Near me and allows location
- **THEN** places are ordered nearest first, each with its distance

#### Scenario: Filters still apply
- **GIVEN** Near me is on and the category "Musalla" is selected
- **WHEN** the list is shown
- **THEN** only musallas are listed, nearest first

#### Scenario: Turn Near me off
- **WHEN** the visitor taps Near me again
- **THEN** the default order returns

### Requirement: Location asked only on request
The system SHALL ask for the visitor's location only after they tap Near me, never when the page opens.

#### Scenario: First visit
- **WHEN** a visitor opens the home page
- **THEN** no location permission prompt appears

### Requirement: Location denied or unavailable
The system SHALL keep the default order and show one short message when location is denied or unavailable, and SHALL NOT ask again until the visitor taps Near me again.

#### Scenario: Permission denied
- **WHEN** the visitor denies location
- **THEN** the default order stays and a short message explains location is off

#### Scenario: Location times out
- **WHEN** the device cannot determine a location in time
- **THEN** the default order stays and a short message says the location was not found

### Requirement: Approximate location
The system SHALL still order by distance when the location is poor (accuracy worse than 1 km), and SHALL label the distances as approximate.

#### Scenario: Indoor location
- **GIVEN** a location with accuracy worse than 1 km
- **WHEN** distances are shown
- **THEN** they are labelled approximate

### Requirement: Location kept private
The system SHALL NOT put the visitor's coordinates in the page address, in stored data or in any request to a server of ours.

#### Scenario: Share a link while Near me is on
- **WHEN** the visitor copies the page address
- **THEN** it holds no coordinates
