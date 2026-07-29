import pandas as pd

from sqlalchemy.orm import Session

from backend.database import SessionLocal
from backend.models.company import Company


CSV_PATH = "backend/data/EQUITY_L.csv"


def import_companies():

    db: Session = SessionLocal()

    try:

        df = pd.read_csv(CSV_PATH)

# Remove leading/trailing spaces from column names
        df.columns = df.columns.str.strip()

        inserted = 0
        updated = 0
        skipped = 0

        for index, row in df.iterrows():

            try:

                symbol = str(row["SYMBOL"]).strip().upper()
                company_name = str(row["NAME OF COMPANY"]).strip()
                series = str(row["SERIES"]).strip().upper()
                isin = str(row["ISIN NUMBER"]).strip()

                if series != "EQ":
                    skipped += 1
                    continue

                company = (
                    db.query(Company)
                    .filter(Company.symbol == symbol)
                    .first()
                )

                if company:

                    company.company_name = company_name
                    company.series = series
                    company.isin = isin
                    company.exchange = "NSE"

                    updated += 1

                else:

                    db.add(
                        Company(
                            symbol=symbol,
                            company_name=company_name,
                            exchange="NSE",
                            isin=isin,
                            series=series,
                            sector=None,
                            industry=None,
                            asset_type="Stock",
                        )
                    )

                    inserted += 1

            except Exception as e:

                skipped += 1
                print(f"Skipped row{index + 1}: {e}")

        print("Pending new objects:", len(db.new))
        print("About to commit...")

        db.commit()

        print("Commit successful!")

        print("\n========== IMPORT COMPLETE ==========")
        print(f"Inserted : {inserted}")
        print(f"Updated  : {updated}")
        print(f"Skipped  : {skipped}")
        print("=====================================\n")

    finally:

        db.close()


if __name__ == "__main__":
    import_companies()