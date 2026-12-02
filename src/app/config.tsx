import { StyleSheet, Text, TextInput, View } from "react-native";

export default function Config() {

    return (
        <View>
            <Text>Configurações</Text>


            <Text>Definir tempo máximo entre aparições</Text>
            <TextInput/>

            <Text>Habilitar variações</Text>
            <View>
                <View>
                    <img src="assets\images\kugo.jpg" alt="oku" />
                    
                </View>
            </View>

        </View>
    )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});