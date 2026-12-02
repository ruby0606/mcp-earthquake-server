#  Comprehensive Earthquake Monitoring MCP Server

A complete Model Context Protocol (MCP) server that provides access to multiple earthquake monitoring data sources including IRIS seismological data, GNSS/GPS crustal deformation measurements, and USGS earthquake feeds for comprehensive earthquake monitoring and analysis.

##  Quick Links for Sharing

###  For Other Developers
 **[Developer Setup Guide](DEVELOPER-SETUP.md)** - Complete installation and integration guide

### 🔬 For Researchers & Seismologists  
 **[Research Guide](docs/RESEARCH-GUIDE.md)** - Scientific applications and research use cases

###  Extended Documentation
 **[Documentation Index](docs/README.md)** - Complete documentation directory

---

##  Quick Start

1. **Clone and install:**
```bash
git clone <repository-url>
cd mcp-earthquake-server
npm install
npm run build
```

2. **Test the installation:**
```bash
npm test     # offline unit tests + starts the server and lists its tools
npm start    # runs the server over stdio
```

3. **Configure your MCP client** (see [Developer Setup Guide](DEVELOPER-SETUP.md))

##  Key Features
-  **Global Coverage** - Worldwide monitoring
-  **Real-time Data** - Live earthquake feeds and rapid analysis
-  **Multi-source Integration** - IRIS + USGS + GNSS
- 🛠 **7 Tools, 5 Resources, 2 Prompts** - From basic queries to regional analysis
-  **Tested** - Offline unit tests plus optional live-data test scripts

## Features

###  Data Sources
- **IRIS (Incorporated Research Institutions for Seismology)** - Earthquake catalogs, waveform data, and station information
- **GNSS Networks** - GPS/GNSS station displacement measurements from UNAVCO, Nevada Geodetic Laboratory, and other providers
- **USGS Earthquake Hazards Program** - Real-time earthquake feeds, ShakeMap data, and seismic hazard assessments
- **Real-time Monitoring** - Latest earthquake activity and GNSS crustal deformation

###  Resources Available
| Name | URI template | Description |
|------|--------------|-------------|
| `iris-catalog` | `iris://catalog/{region}` | Earthquake events from the IRIS FDSN event service |
| `gnss-stations` | `gnss://stations/{network}` | GPS/GNSS station network information |
| `realtime-earthquakes` | `realtime://earthquakes/{hours}` | Latest earthquake activity (IRIS) for the past N hours |
| `usgs-realtime` | `usgs://earthquakes/{timeframe}` | USGS real-time GeoJSON summary feeds |
| `usgs-shakemap` | `usgs://shakemap/{eventid}` | ShakeMap intensity and ground motion for one event |

###  Tools Provided
**Seismic Analysis:**
- **analyze-seismic-activity** - Seismic activity statistics and a heuristic risk level for a region
- **fetch-waveform** - Retrieve seismic waveform data from IRIS (needs Python, see Prerequisites)

**Geodetic Monitoring:**
- **monitor-gnss-displacement** - Monitor GPS stations for unusual crustal movements

**USGS Data Integration:**
- **get-usgs-earthquakes** - Retrieve recent earthquakes from USGS real-time feeds
- **search-usgs-earthquakes** - Search USGS earthquake database with custom parameters
- **get-usgs-shakemap** - Retrieve ShakeMap data for specific earthquakes
- **get-seismic-hazard** - Get USGS Design Maps ground-motion values (PGA, Ss, S1, SDS, SD1) for a US location; optional `siteClass` (A-E, default C) and `riskCategory` (I-IV, default II). Returns `structuredContent` as well as text.

> **Note:** The USGS Design Maps service only covers the United States and its territories. Other locations, or invalid inputs, return an error result (`isError: true`) that points to the GEM global hazard map instead.

InSAR support (`src/providers/insar-provider.ts`) exists as a provider class but is **not yet exposed as MCP tools**. See [docs/INSAR-INTEGRATION.md](docs/INSAR-INTEGRATION.md).

###  Prompts
- **earthquake-risk-assessment** - Generate comprehensive risk assessments
- **interpret-seismic-data** - Help interpret complex seismic data

## Installation & Setup

### Prerequisites
- Node.js 18+
- MCP-compatible client (Claude Desktop, VS Code, etc.)
- Only for `fetch-waveform`: Python 3 available as `python` on the PATH, with `pip install obspy numpy requests` (used by `miniseed_parser.py`)

### Installation
1. Clone and install dependencies:
```bash
git clone https://github.com/ruby0606/mcp-earthquake-server.git
cd mcp-earthquake-server
npm install
```

2. Build the TypeScript code:
```bash
npm run build
```

3. Start the development server:
```bash
npm run dev
```

### MCP Client Configuration

#### Claude Desktop
Add to your Claude Desktop configuration file (`%APPDATA%\\Claude\\claude_desktop_config.json` on Windows):

```json
{
  "mcpServers": {
    "earthquake-data": {
      "command": "node",
      "args": ["C:\\path\\to\\mcp-earthquake-server\\dist\\index.js"]
    }
  }
}
```

#### VS Code
Add a `.vscode/mcp.json` file to your workspace (this repo does not ship one):

```json
{
  "servers": {
    "earthquake-data": {
      "type": "stdio",
      "command": "node",
      "args": ["${workspaceFolder}/dist/index.js"]
    }
  }
}
```

## Usage Examples

### Analyze Seismic Activity
```typescript
// Analyze earthquake risk for Southern California
await analyzeSeismicActivity({
  latitude: 34.0522,
  longitude: -118.2437,
  radius: 100,
  timeWindow: 30,
  minMagnitude: 3.0
});
```

### Monitor GNSS Displacements
```typescript
// Check for unusual crustal movements in Japan
await monitorGnssDisplacement({
  region: "japan",
  threshold: 5.0,
  timeWindow: 7
});
```

### Search the USGS Catalog
```typescript
// M4+ earthquakes within 300 km of Santiago, Chile in January 2024
await client.callTool({
  name: "search-usgs-earthquakes",
  arguments: {
    startTime: "2024-01-01",
    endTime: "2024-01-31",
    latitude: -33.45,
    longitude: -70.66,
    maxRadiusKm: 300,
    minMagnitude: 4.0
  }
});
```

### Read a Resource
```typescript
// USGS M4.5+ earthquakes from the past week
const feed = await client.readResource({ uri: "usgs://earthquakes/week?magnitude=4.5" });
```

## API Reference

### Resources

Resources are registered as MCP resource templates on their path (`iris://catalog/{region}`, `gnss://stations/{network}`, `realtime://earthquakes/{hours}`, `usgs://earthquakes/{timeframe}`, `usgs://shakemap/{eventid}`), so they show up in `resources/templates/list`. Query-string parameters are optional and read from the URI.

#### IRIS Earthquake Catalog
- **URI Pattern**: `iris://catalog/{region}?starttime={start}&endtime={end}&minmag={minmag}`
- **Description**: Access earthquake events from the IRIS FDSN event service
- **Parameters**:
  - `region`: Label for the request. It is **not** sent to IRIS as a filter, so results are global.
  - `starttime`: ISO datetime string (default: 30 days ago)
  - `endtime`: ISO datetime string (default: now)
  - `minmag`: Minimum magnitude threshold (default: 4.0)

#### GNSS Station Network
- **URI Pattern**: `gnss://stations/{network}?region={region}`
- **Description**: GPS/GNSS station information and status
- **Parameters**:
  - `network`: Network code (PBO, IGS, GEONET, etc.)
  - `region`: Geographic region

#### Real-time Earthquake Feed
- **URI Pattern**: `realtime://earthquakes/{hours}?magnitude={mag}` (e.g. `realtime://earthquakes/24?magnitude=3.0`)
- **Description**: Latest earthquake activity from multiple networks
- **Parameters**:
  - `magnitude`: Minimum magnitude (default: 2.5)
  - `hours`: Time window in hours, as the path segment (default: 24)

#### USGS Real-time Earthquakes
- **URI Pattern**: `usgs://earthquakes/{timeframe}?magnitude={magnitude}` (e.g. `usgs://earthquakes/day?magnitude=2.5`)
- **Parameters**:
  - `timeframe`: `hour`, `day`, `week` or `month`
  - `magnitude`: `significant`, `all`, `4.5`, `2.5` or `1.0` (default: `all`)
- Returns the raw USGS GeoJSON FeatureCollection. Note that USGS can report `mag: null` for some events.

#### USGS ShakeMap
- **URI Pattern**: `usgs://shakemap/{eventid}` (e.g. `usgs://shakemap/us6000jllz`)
- Returns event details plus any ShakeMap contours and station data that USGS publishes for the event.

### Tools

#### Analyze Seismic Activity
Comprehensive earthquake risk analysis including:
- Statistical analysis of earthquake patterns
- Gutenberg-Richter b-value calculation
- Hazard probability assessment
- GNSS correlation analysis
- Risk level determination and recommendations

**Parameters**:
- `latitude`: Region center latitude
- `longitude`: Region center longitude  
- `radius`: Analysis radius in kilometers (default: 100). It is converted to degrees for the IRIS `maxradius` parameter (1° ≈ 111.2 km).
- `timeWindow`: Time window in days (default: 30)
- `minMagnitude`: Minimum earthquake magnitude (default: 3.0)

#### Fetch Waveform Data
Retrieve seismic waveform data for specific earthquake events.

**Parameters**:
- `eventId`: IRIS event identifier
- `network`: Seismic network code (default: "US")
- `station`: Station code
- `channel`: Channel code (default: "BHZ")
- `startTime`: Start time (ISO format)
- `endTime`: End time (ISO format)

#### Monitor GNSS Displacements
Check GNSS stations for unusual crustal movements that might indicate seismic activity.

**Parameters**:
- `region`: Region name (e.g., 'california', 'japan', 'chile')
- `threshold`: Displacement threshold in millimeters (default: 5.0)
- `timeWindow`: Time window in days (default: 7)

**How it works**: For each station, it downloads the Nevada Geodetic Laboratory daily time series (`.tenv3`, IGS14 frame), converts positions from meters to millimeters, and reports the **vertical** change between the first and last day in the window. Displacement is signed (uplift is positive, subsidence is negative), and a station is flagged when `|displacement| >= threshold`. Stations with no data in the window are skipped.

#### Get USGS Earthquakes
Recent earthquakes from the USGS real-time summary feeds.

**Parameters**:
- `timeframe`: `hour`, `day`, `week` or `month` (default: `day`)
- `magnitude`: `significant`, `all`, `4.5`, `2.5` or `1.0` (default: `all`)

#### Search USGS Earthquakes
Query the USGS ComCat catalog (FDSN event service).

**Parameters** (all optional except `limit`, which has a default):
- `startTime`, `endTime`: dates (`YYYY-MM-DD`) or ISO datetimes
- `minLatitude`, `maxLatitude`, `minLongitude`, `maxLongitude`: bounding box
- `latitude`, `longitude`, `maxRadiusKm`: circle search, radius in km
- `minMagnitude`, `maxMagnitude`
- `limit`: maximum results (default: 100, max: 20000)

The "Top Results" list shows the 15 largest events among the results.

#### Get USGS ShakeMap
**Parameters**: `eventId` - USGS event ID (e.g. `us6000jllz`)

#### Get Seismic Hazard
Design ground-motion values from the USGS Design Maps service (ASCE 7-16).

**Parameters**:
- `latitude`, `longitude`: location (United States and territories only)
- `siteClass`: `A`-`E` (default: `C`)
- `riskCategory`: `I`-`IV` (default: `II`)

**Returns**: PGA, Ss, S1, SDS, SD1, Fa, Fv and TL as text, and the same values as `structuredContent`. These are long-term design values, not a short-term forecast.

## Data Processing & Analysis

### Earthquake Catalog Analysis
- **Magnitude-frequency analysis** using Gutenberg-Richter relations
- **Temporal pattern detection** for accelerating/decelerating seismicity
- **Spatial clustering analysis** to identify earthquake swarms
- **Completeness threshold estimation** for reliable statistical analysis

### GNSS Data Processing
- **Displacement monitoring** with configurable thresholds
- **Time series analysis** for station movements
- **Anomaly detection** using statistical methods
- **Co-seismic and post-seismic deformation** correlation

### Risk Assessment Methodology
`analyze-seismic-activity` assigns a heuristic risk level from a simple score. It has not been backtested or calibrated, so treat it as a summary of recent activity, not a probability. The score uses:

1. **Recent large earthquakes** (M≥6.0)
2. **Seismic activity rates** (events per day)
3. **GNSS displacement anomalies** 
4. **Depth distribution** (shallow events more hazardous)
5. **Historical context** and regional tectonics

Risk levels: `low` | `moderate` | `high` | `critical`

## Supported Regions & Networks

### GNSS Networks
- **PBO** - Plate Boundary Observatory (Western US)
- **CGPS** - Continuous GPS (California)
- **GEONET** - GPS Earth Observation Network (Japan)
- **CAP** - Central Andes Project (Chile)
- **RING** - Rete Integrata Nazionale GPS (Italy)
- **COCONet** - Continuously Operating Caribbean GPS Network

### Regional Coverage
- **California** - Comprehensive PBO and CGPS coverage
- **Japan** - GEONET high-density network
- **Chile** - Nazca Plate subduction monitoring
- **New Zealand** - Alpine Fault and subduction zone
- **Alaska** - Pacific-North American plate boundary
- **Mediterranean** - Complex plate boundaries and active faults

## Development

### Project Structure
```
src/
├── index.ts                    # MCP server: resources, tools and prompts
├── providers/
│   ├── iris-provider.ts        # IRIS FDSN event/station/dataselect
│   ├── usgs-provider.ts        # USGS feeds, ComCat search, ShakeMap, Design Maps
│   ├── gnss-provider.ts        # NGL station metadata and tenv3 time series
│   └── insar-provider.ts       # InSAR (not yet exposed as tools)
├── analyzers/
│   └── earthquake-analyzer.ts  # Statistics and heuristic risk level
├── config/
│   └── scientific-constants.ts # Thresholds and defaults
├── services/                   # Standalone helpers (not used by index.ts)
└── utils/
    └── format.ts               # Coordinate formatting and safe statistics
miniseed_parser.py              # Python helper used by fetch-waveform
```

### Building
```bash
npm run build    # Compile TypeScript
npm run dev      # Development mode with auto-reload
npm run start    # Production mode
```

### Testing
```bash
npm test                  # Build, then run offline unit tests (test/unit.test.js, test/earthquake-analyzer.test.js)
npm run test:all          # All node:test files (*.test.js); some call live services
npm run test:live         # Live data validation against real APIs
npm run test:integration  # MCP integration tests
```

`npm test` needs no network access. It also starts the built server over stdio and checks that the tools and resource templates are registered. The other `test:*` scripts and the `test/test-*.js` scripts call live USGS, IRIS, NGL or InSAR services, so they can fail when those services are slow or unreachable.

## Contributing

Contributions are welcome! Areas for improvement:

1. **Additional Data Sources**
   - International seismic networks
   - Volcano monitoring integration

2. **Enhanced Analysis**
   - Machine learning earthquake prediction
   - Fault system modeling
   - Tsunami risk assessment

3. **Real-time Features**  
   - WebSocket earthquake feeds
   - Alert system integration
   - Mobile notifications

## Data Attribution & Usage

### **📋 Required Citations**

When using data from this server in research or publications, please include appropriate citations:

**IRIS Data:**
> Data services products from the IRIS DMC are funded through the Seismological Facilities for the Advancement of Geoscience (SAGE) Award of the National Science Foundation under Cooperative Support Agreement EAR-1851048.

**USGS Data:**
> Earthquake data provided by the U.S. Geological Survey Earthquake Hazards Program. Any use of trade, firm, or product names is for descriptive purposes only and does not imply endorsement by the U.S. Government.

**GNSS Data:**
> GNSS data provided by UNAVCO/EarthScope, Nevada Geodetic Laboratory, and contributing global networks. Please acknowledge the specific network operators in your research.


### **⚠️ Usage Terms & Limitations**

- **Non-Commercial**: IRIS and USGS data are provided for research and educational purposes
- **Real-time Limitations**: Earthquake data may have processing delays; not suitable for emergency response
- **Quality Notice**: Data quality varies by source and region; always verify critical measurements
- **Rate Limits**: Respect API rate limits to ensure continued access for all users
- **Academic Use**: Follow institutional data sharing policies for research applications

### ** Data Freshness**

- **USGS**: Real-time to 5-minute updates
- **IRIS**: Near real-time to several hours. Note that the IRIS FDSN *event* service (used by `iris-catalog`, `realtime-earthquakes` and `analyze-seismic-activity`) may be retired; if those return errors, use the USGS tools instead.
- **GNSS**: Daily to weekly updates

## License

This project is licensed under the MIT License. See LICENSE file for details.

## Acknowledgments

- **IRIS** - Incorporated Research Institutions for Seismology
- **UNAVCO** - University NAVSTAR Consortium (now EarthScope)
- **Nevada Geodetic Laboratory** - University of Nevada, Reno
- **USGS** - United States Geological Survey
- **Global seismic and geodetic networks** worldwide

## Support

For issues, feature requests, or questions:
1. Check existing issues on GitHub
2. Create a new issue with detailed information
3. Include relevant error logs and system information

---

**⚠️ Important Disclaimer**: This software is for research and educational purposes. Earthquake prediction remains scientifically uncertain. Do not rely on this tool for life safety decisions. Always follow official emergency management guidance and early warning systems.
