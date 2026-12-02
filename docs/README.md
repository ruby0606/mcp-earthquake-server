# MCP Earthquake Server Documentation

This directory contains comprehensive documentation for the MCP Earthquake Server project.

## 📚 Documentation Index

### 📖 User Guides
- **[EXAMPLES.md](EXAMPLES.md)** - Usage examples and code samples
- **[RESEARCH-GUIDE.md](RESEARCH-GUIDE.md)** - Scientific research and earthquake monitoring guide

### 🔬 Technical References
- **[GNSS-INTEGRATION.md](GNSS-INTEGRATION.md)** - GNSS network integration and data sources
- **[INSAR-INTEGRATION.md](INSAR-INTEGRATION.md)** - InSAR satellite data via Alaska Satellite Facility DAAC

## 🚀 Quick Start

For initial setup and development, see:
- **[../README.md](../README.md)** - Main project overview and quick start
- **[../DEVELOPER-SETUP.md](../DEVELOPER-SETUP.md)** - Development environment setup instructions

## 📁 Documentation Structure

```
docs/
├── README.md                  # This documentation index
├── EXAMPLES.md               # Usage examples and code samples
├── RESEARCH-GUIDE.md         # Scientific applications guide
├── GNSS-INTEGRATION.md      # GNSS network integration
└── INSAR-INTEGRATION.md     # InSAR satellite data integration
```

## 🌍 Integrated Data Sources

The MCP Earthquake Server provides access to authoritative geophysical data:

- **USGS** - Real-time earthquake feeds, ShakeMap data, and seismic hazard assessments
- **IRIS** - Seismological waveform data and global station networks  
- **GNSS Networks** - GPS displacement monitoring from Nevada Geodetic Laboratory and global networks
- **Sentinel-1 SAR** - Satellite radar interferometry via Alaska Satellite Facility DAAC (provider class only; not yet exposed as MCP tools)

USGS, IRIS and GNSS data are available through the server's MCP tools and resources. See the main README for the full list.

---

**Need Help?** Start with the [README.md](../README.md) and [DEVELOPER-SETUP.md](../DEVELOPER-SETUP.md) in the project root.
