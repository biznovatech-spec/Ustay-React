import PropertyHeader from '../components/PropertyHeader';
import ListPromotion from '../components/promotion/ListPromotion';
import { tp } from '@/i18n/panel';

export default function PromotionContent() {
    return (
        <div>
            <div>
                <PropertyHeader
                    title={tp('Promociones')}
                    descripcion={tp('Destaca tus cuartos en las búsquedas, elige un plan y controla los puntos que utilizas en cada anuncio.')}
                />
            </div>
            <ListPromotion />
        </div>
    );
}