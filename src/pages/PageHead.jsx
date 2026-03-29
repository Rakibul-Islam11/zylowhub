import { Title, Meta } from "react-head";

export default function PageHead({ title, description }) {
    return (
        <>
            <Title>{title}</Title>
            {description && <Meta name="description" content={description} />}
        </>
    );
}
