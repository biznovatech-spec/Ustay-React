import PropertyHeader from '../components/PropertyHeader';
import ListPromotion from '../components/promotion/ListPromotion';

export default function PromotionContent() {
    return (
        <div>
            <div>
                <PropertyHeader
                    title="Promociones"
                    descripcion="Destaca tus cuartos en las búsquedas, elige un plan y controla los puntos que utilizas en cada anuncio."
                />
            </div>
            <ListPromotion />
        </div>
    );
}