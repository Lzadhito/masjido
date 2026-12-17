# place-map Specification

## Purpose

Lets a visitor see places on a map and pick them from a list sheet over it, so a tourist can tell at a glance what is nearby, which place is a masjid, and how current each place's information is.

## Requirements

### Requirement: Map-first home page
The system SHALL show the home page as a map with a list sheet over it. Search and category chips SHALL float over the map. The same filters SHALL apply to the map pins and the list.

#### Scenario: Visitor opens the home page
- **WHEN** a visitor opens the home page
- **THEN** a map with pins and a list sheet of the same places are shown

#### Scenario: Filter applies to both
- **WHEN** the visitor selects the category "Masjid" or searches a name
- **THEN** only matching places appear as pins and in the list

### Requirement: List sheet stops
The system SHALL show the list in a sheet with three stops on phones: peek (summary and place count), half (the map still visible) and full (the list fills the screen). On wide screens the sheet SHALL be a side panel next to the map.

#### Scenario: Drag the sheet
- **WHEN** the visitor drags the sheet up or down
- **THEN** it settles on peek, half or full

#### Scenario: Wide screen
- **WHEN** the screen is wide
- **THEN** the list is a panel beside the map, not over it

### Requirement: Pins by category
The system SHALL show each place as a pin coloured by its category. Category names and colours SHALL come from the category data, not fixed lists in the interface.

#### Scenario: A new category is added in data
- **WHEN** a category with a colour is added to the data
- **THEN** its places appear with that colour and no interface change

### Requirement: Masjid hub pin
The system SHALL show masjids with a larger, visibly different pin than other places.

#### Scenario: Masjid among other places
- **WHEN** a masjid and a restaurant are both on screen
- **THEN** the masjid pin is distinguishable from the restaurant pin by size and shape, not only by colour

### Requirement: Freshness on pins and cards
The system SHALL mark every pin and list card as recently verified, or as stale or never verified. A place verified within the last 90 days counts as recent. The marker SHALL NOT rely on colour alone.

#### Scenario: Recently verified place
- **GIVEN** a place verified 30 days ago
- **WHEN** it is shown as a pin or a card
- **THEN** it carries the recent mark

#### Scenario: Never verified place
- **GIVEN** a place with no verification record
- **WHEN** it is shown as a pin or a card
- **THEN** it carries the stale mark and the same text meaning as on its place page

### Requirement: Pin and card are linked
The system SHALL highlight a place's card at the top of the sheet when its pin is tapped, and SHALL open the place page when the card is tapped. The selected place SHALL be kept in the page address so the view can be shared.

#### Scenario: Tap a pin
- **WHEN** the visitor taps a pin
- **THEN** that place's card is highlighted and scrolled into view

#### Scenario: Tap a card
- **WHEN** the visitor taps a card
- **THEN** the place page opens

#### Scenario: Shared link
- **GIVEN** a link with a selected place
- **WHEN** it is opened
- **THEN** that place is highlighted and the map is centred on it

### Requirement: Nearest prayer place
The system SHALL, once the visitor's location is known, show at the top of the sheet the nearest masjid or musalla with its distance and walking time.

#### Scenario: Location known
- **WHEN** the visitor has allowed location
- **THEN** the nearest masjid or musalla is shown with distance and walking time

#### Scenario: Location not known
- **WHEN** the location is not known
- **THEN** no nearest-place strip is shown and no empty box appears

### Requirement: Works when the map cannot load
The system SHALL keep search, filters, the list and Near me working when the map cannot load (no key, quota used up, no connection). The map area SHALL then show a short note that the map is unavailable.

#### Scenario: No map key configured
- **WHEN** the app runs without a map key
- **THEN** the list sheet works, and the map area states the map is unavailable

#### Scenario: Network failure
- **WHEN** the map script fails to load
- **THEN** the same note is shown and the list stays usable

### Requirement: Map language follows the interface language
The system SHALL label the map in the visitor's chosen language, English or Korean.

#### Scenario: Switch to Korean
- **WHEN** the visitor switches the interface to Korean
- **THEN** the map labels are Korean once the map reloads
