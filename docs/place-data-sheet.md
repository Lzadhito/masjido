# Place data sheet: columns

For Byungchan. One row per place, exported as CSV and loaded with the admin Import button.
`docs/sample-places.csv` is a filled-in example. A row with any error is not imported, and the
import names its line, e.g. `Line 7: hours must look like mon-fri 09:00-18:00`.

| Column | Needed | What to write |
|---|---|---|
| `id` | no | Leave blank: it is made from the English name and area |
| `category` | yes | `masjid`, `musalla` (Muslim prayer room), `prayer-room` (multi-faith room in an airport, mall or office), `restaurant`, `mart` |
| `name_en`, `name_ko` | English yes | Place name |
| `area_en`, `area_ko` | English yes | Neighbourhood, e.g. `Itaewon, Seoul` |
| `address_en`, `address_ko` | English yes | Street address |
| `region` | no | `seoul` (default) or `busan`; ask Dito to add others first |
| `lat`, `lng` | yes | Coordinates, e.g. `37.5342`, `126.9948` |
| `phone` | no | As it should be shown |
| `hours` | no | See below. Blank = hours unknown (not "closed") |
| `hours_note_en`, `hours_note_ko` | no | Exceptions in words: `Closed on Chuseok`, `Open longer in Ramadan` |
| `jumuah` | no | Masjid and musalla only. One time per khutbah: `13:00, 14:30` |
| `ownership` | no | Masjid only: `waqf` or `owned` |
| `station_en`, `station_ko` | no | Nearest station: `Itaewon Station, exit 3` |
| `halal` | no | Restaurant and mart only: `certified`, `muslim-owned`, `muslim-friendly`, `pork-free`, `self-declared` |
| `access_notes_en` | no | `Door locked, ask at the front desk` |
| `verified_date`, `verified_by` | no | Together: `2026-12-01`, `Byungchan` |

Not in the sheet: photos, community info (offers, programs, contacts) and the masjid's own prayer
times. Those are entered in the admin screen.

## Hours

Times are Korean time, 24-hour, always two digits: `09:00`, not `9:00`.

| Write | Means |
|---|---|
| `mon-fri 09:00-18:00; sat 10:00-15:00` | Weekdays 9 to 6, Saturday 10 to 3, closed Sunday |
| `mon-sun 05:00-22:00` | Every day (a range alone, `05:00-22:00`, means the same) |
| `24h` | Always open |
| `fri 09:00-12:00,14:00-18:00` | Two openings on one day |
| `mon,wed 10:00-17:00` | Only those days |
| `fri-sat 18:00-02:00` | Past midnight: open until 2 am the next morning |
| `sun-thu 11:00-23:00` | Day ranges can wrap through the week |
| `sat 10:00-24:00` | Until midnight |

A day that isn't listed is closed. Anything else, such as public holidays or Ramadan hours, goes in
`hours_note_en`.
