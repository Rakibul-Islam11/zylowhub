import PageTitle from "../../helmet/PageTitle";

const Error = () => {
    return (
        <div className="h-screen flex flex-col justify-center items-center bg-gray-50 text-gray-800">
            <PageTitle title="Page Not Found" />
            <h1 className="text-6xl font-bold mb-4">404</h1>
            <p className="text-xl">Page Not Found</p>
        </div>
    );
};

export default Error;
