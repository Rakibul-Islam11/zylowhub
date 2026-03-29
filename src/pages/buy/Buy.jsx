import RentPageInbuy from "../buy-pages/RentPageInbuy";
import SellPgaeInBuy from "../buy-pages/SellPgaeInBuy";
import PageHead from "../PageHead";

const Buy = () => {
    return (
        <div>
            <PageHead
                title="zylowhub | Buy"
                                                    
                        />
            <SellPgaeInBuy></SellPgaeInBuy>
            <RentPageInbuy></RentPageInbuy>
        </div>
    );
};

export default Buy;