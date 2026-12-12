import { Lottie } from 'lottie-react';
import infiniteLoop from 'assets/img/animated-icons/infinite-loop.json';

const LoaderInfiniteLoop = () => {
    return (
        <center>
            <Lottie
                src={infiniteLoop}
                autoplay
                loop={true}
                style={{ height: '130px', width: '130px' }}
            />
        </center>
    );
};

export default LoaderInfiniteLoop;
