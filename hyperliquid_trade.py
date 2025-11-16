import sys
import json
from hyperliquid.info import Info
from hyperliquid.exchange import Exchange
from hyperliquid.utils import constants
import eth_account
import time

def execute_spot_trade(private_key, is_sell, hype_amount, usdh_amount):
    """Execute a spot market order on Hyperliquid testnet"""
    
    # Setup
    account = eth_account.Account.from_key(private_key)
    address = account.address
    
    # Use testnet
    base_url = constants.TESTNET_API_URL
    info = Info(base_url, skip_ws=True)
    exchange = Exchange(account, base_url)
    
    print(f"Trading as: {address}", file=sys.stderr)
    print(f"Action: {'SELL' if is_sell else 'BUY'} {hype_amount} HYPE", file=sys.stderr)
    
    try:
        # HYPE spot token using @index format
        token = "@1339"  # HYPE/USDH spot pair index
        is_buy = not is_sell
        sz = float(hype_amount)
        
        # Price limits within 80% of ref price (~200)
        if is_sell:
            limit_px = 50  # Low price for immediate sell
        else:
            limit_px = 500  # High price for immediate buy
        
        print(f"Placing spot order on token {token}", file=sys.stderr)
        print(f"Size: {sz}, Limit Price: {limit_px}, Is Buy: {is_buy}", file=sys.stderr)
        
        # Place order with IOC (Immediate or Cancel) for market-like execution
        order_result = exchange.order(
            token,
            is_buy,
            sz,
            limit_px,
            {"limit": {"tif": "Ioc"}}  # Immediate or Cancel
        )
        
        print(f"Order result: {json.dumps(order_result, indent=2)}", file=sys.stderr)
        
        # Wait for order to process
        time.sleep(2)
        
        # Check if order succeeded
        success = False
        if order_result and order_result.get("status") == "ok":
            response_data = order_result.get("response", {}).get("data", {})
            statuses = response_data.get("statuses", [])
            
            if len(statuses) > 0:
                status = statuses[0]
                if "filled" in status:
                    print(f"✅ Order FILLED: {status['filled']}", file=sys.stderr)
                    success = True
                elif "resting" in status:
                    print(f"⏳ Order RESTING (partial fill)", file=sys.stderr)
                    success = True
                else:
                    print(f"Status: {status}", file=sys.stderr)
        
        # Return result
        result = {
            "success": success,
            "order": order_result,
            "actualHype": hype_amount,
            "actualUsdh": usdh_amount,
        }
        
        print(json.dumps(result))
        return 0
        
    except Exception as e:
        print(f"❌ Trade failed: {str(e)}", file=sys.stderr)
        import traceback
        traceback.print_exc(file=sys.stderr)
        
        result = {
            "success": False,
            "error": str(e),
            "actualHype": "0",
            "actualUsdh": "0"
        }
        print(json.dumps(result))
        return 1

if __name__ == "__main__":
    if len(sys.argv) != 5:
        print("Usage: python hyperliquid_trade.py <private_key> <is_sell> <hype_amount> <usdh_amount>", file=sys.stderr)
        sys.exit(1)
    
    private_key = sys.argv[1]
    is_sell = sys.argv[2].lower() == 'true'
    hype_amount = sys.argv[3]
    usdh_amount = sys.argv[4]
    
    sys.exit(execute_spot_trade(private_key, is_sell, hype_amount, usdh_amount))