WITH origin AS (
    SELECT ST_SetSRID(ST_MakePoint(-80.2000, 25.7700), 4326) AS geom
),
candidates AS (
    SELECT
        label,
        ST_SetSRID(ST_MakePoint(longitude, latitude), 4326) AS geom
    FROM (VALUES
        ('East',  -80.1905, 25.7700),
        ('North', -80.2000, 25.7795)
    ) AS points(label, longitude, latitude)
)
SELECT
    c.label,
    ROUND(ST_Distance(o.geom, c.geom)::numeric, 4) AS distance_degrees,
    ROUND(ST_Distance(o.geom::geography, c.geom::geography)) AS distance_meters,
    ST_DWithin(o.geom::geography, c.geom::geography, 1000) AS within_1km
FROM origin AS o
CROSS JOIN candidates AS c
ORDER BY c.label;
