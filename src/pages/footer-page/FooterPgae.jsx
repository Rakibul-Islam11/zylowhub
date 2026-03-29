
import footerImg from '../../assets/footer-image/footer-art.svg'
import navBrabdIng from '../../assets/navbrand-img/300Asset 3@54x.webp'
const FooterPgae = () => {
    return (
        <div className=''>
            <div className='flex flex-row'>
                <img className='hidden md:block' src={navBrabdIng} alt="" />
                <img className='object-fit-fill md:w-[100%] mb-16 md:mb-0 md:mt-15' src={footerImg} alt="" />
            </div>
        </div>
    );
};

export default FooterPgae;