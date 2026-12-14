from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field

Latitude = Annotated[float, Field(ge=-90, le=90)]
Longitude = Annotated[float, Field(ge=-180, le=180)]


class GeoPoint(BaseModel):
    model_config = ConfigDict(extra="forbid")

    lat: Latitude
    lon: Longitude


class Telemetry(BaseModel):
    model_config = ConfigDict(extra="forbid")

    vehicle_id: str
    lat: Latitude
    lon: Longitude
    alt_rel_m: float
    groundspeed_mps: Annotated[float, Field(ge=0)]
    heading_deg: Annotated[float, Field(ge=0, lt=360)]
    battery_voltage_v: Annotated[float, Field(ge=0)]
    battery_remaining_pct: Annotated[int, Field(ge=0, le=100)] | None
    home: GeoPoint | None


class TelemetryMessage(BaseModel):
    model_config = ConfigDict(extra="forbid", json_schema_serialization_defaults_required=True)

    type: Literal["telemetry"] = "telemetry"
    ts: Annotated[int, Field(ge=0)]
    payload: Telemetry
