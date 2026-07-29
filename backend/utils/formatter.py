def round2(value):
    if value is None:
        return None

    try:
        return round(float(value), 2)
    except Exception:
        return value