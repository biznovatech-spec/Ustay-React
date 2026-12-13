import { IconLogo } from '@/presentation/assets/icons/icon-logo'
import DashboardHeader from './DashboardHeader';
import { Link, useLocation } from 'react-router-dom'

export default function Header() {
    const { pathname } = useLocation();
    if (['/IMS', '/IMS/dashboard'].includes(pathname.replace(/\/$/, ''))) return <DashboardHeader />;
    return (
        <div className='bg-secondary shadow-sm h-18 flex justify-between text-white px-4 sm:px-14'>
            <div className='flex items-center justify-center'>
                <IconLogo className='h-12 w-12' />
                <span className='text-2xl sm:text-4xl font-logo'>IMS</span>
            </div>
            <div className='flex items-center'>
                <Link
                    to='/home'
                >
                    <button className='text-xs sm:text-base border border-white rounded px-3 py-1 hover:bg-white hover:text-black transition-colors'>
                        Ir a vista de usuario
                    </button>
                </Link>
            </div>
        </div>
    )
}