from backend.models.holding import Holding


class GrowwMapper:

    @staticmethod
    def map_holdings(holdings, user_id, broker_account_id):
        mapped_holdings = []

        for item in holdings:

            exchanges = item.get("tradable_exchanges") or []

            holding = Holding(
                user_id=user_id,
                broker_account_id=broker_account_id,

                exchange=exchanges[0] if exchanges else None,
                symbol=item.get("trading_symbol") or item.get("isin"),
                isin=item.get("isin"),

                quantity=item.get("quantity", 0),
                average_price=item.get("average_price", 0),

                # These will be filled once we fetch market quotes
                last_price=None,
                invested_value=item.get("quantity", 0) * item.get("average_price", 0),
                current_value=None,
                pnl=None,
                pnl_percentage=None,
                day_change=None,
                day_change_percentage=None,
            )

            mapped_holdings.append(holding)

        return mapped_holdings