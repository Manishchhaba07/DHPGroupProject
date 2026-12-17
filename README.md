# Air Quality Insight (DHP Group Project)

An interactive dashboard for exploring global and Indian air-quality (AQI) data: country rankings, yearly trends (2018–2024), monthly city-level AQI on a map, comparisons, graphs and insights.

**Live demo:** [dhpgroupproject.onrender.com](https://dhpgroupproject.onrender.com/)

> Hosted on Render's free plan: the first visit after a period of inactivity can take 30–60 seconds while the server wakes up.

## Tech stack

- **Backend:** Python, Flask, pandas (serves pages and JSON APIs built from CSV data)
- **Frontend:** HTML, CSS, JavaScript
- **Deployment:** Render (gunicorn)

## Pages

| Route | Page |
|---|---|
| `/` | Dashboard |
| `/compare` | Compare countries |
| `/trends` | Yearly trends |
| `/graphs` | Graphs |
| `/ranking` | Country ranking |
| `/insights` | Insights |
| `/city-view` | City AQI map |
| `/about` | About |

## API

| Endpoint | Returns |
|---|---|
| `/api/country-trends` | AQI by year for each country |
| `/api/country-graph-data` | Country data for graphs |
| `/api/ranking-data` | Countries ranked by 2024 AQI |
| `/api/top-cities` | 50 most polluted cities (average AQI) |
| `/api/indian-cities` | 15 most polluted Indian cities with coordinates |
| `/api/city-aqi?month=Jan` | City AQI for one month, with coordinates |
| `/api/insights-data` | Monthly averages, most and least polluted countries |

## Run locally

Requires Python 3.11.

```bash
git clone https://github.com/Manishchhaba07/DHPGroupProject.git
cd DHPGroupProject
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS / Linux
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

Then open http://127.0.0.1:5000.

## Deploy on Render

The repo includes a `render.yaml` blueprint. On Render, choose **New → Blueprint**, connect this repository, and apply. Or create a **Web Service** with:

- Build command: `pip install -r requirements.txt`
- Start command: `gunicorn app:app --bind 0.0.0.0:$PORT`
- Environment variable: `PYTHON_VERSION=3.11.9`
- Optional: `GA_MEASUREMENT_ID=G-XXXXXXXXXX` to turn on Google Analytics 4 visit tracking. When it isn't set (for example when running locally), no analytics code is loaded.

## Data

CSV files in `static/data/`:

- `polluted_COUNTRIES.csv`: country AQI by year (2018–2024) and population
- `updated_polluted_cities_with_coordinates.csv`: monthly city AQI with latitude and longitude
- `AQI and Lat Long of Countries.csv`: city AQI by country with pollutant breakdown (CO, ozone, NO2, PM2.5) and coordinates

The data was collected by web scraping the sources below and saved as these CSV files. The scraping scripts are not part of this repository, because the app only needs the CSVs.

## Credits

**Data sources** (all credit for the underlying measurements belongs to them):

- [AQI.in](https://www.aqi.in/in): city-level air quality readings for India
- [IQAir](https://www.iqair.com/in-en/air-quality/india/rajasthan): air quality data and rankings for Indian cities and countries worldwide
- [AirNow (US EPA)](https://www.airnow.gov/aqi/aqi-basics/): AQI categories, colour scale and health guidance

**Inspiration:** the idea to build this project and raise awareness about air pollution among students came from Dhruv Rathee's video on air pollution.

This is a student project made for educational purposes and is not affiliated with or endorsed by any of the sources above.
