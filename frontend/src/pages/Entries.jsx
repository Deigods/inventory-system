import api from "../services/api";

export default function Test() {
    const test = async () => {
        try {
            const response = await api.get("/entrys/");
            console.log(response.data);
        }catch (error) {
            console.error(error.response?.data || error.message)
        }
        
    }
    return (
        <button onClick={test}>Pulsa</button>
    )
}