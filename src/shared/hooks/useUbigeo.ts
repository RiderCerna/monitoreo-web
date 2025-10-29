import { useState, useEffect } from "react";
import {
  departamentos as departamentosData,
  getProvinciasByDepartamento,
  getDistritosByProvincia
} from "../utils/UbigeoData";



type UbigeoItem = {
  id_ubigeo: string;
  nombre_ubigeo: string;
};

type UseUbigeoParams = {
  departamento?: string;
  provincia?: string;
  distrito?: string;
};

export function useUbigeo(initialValues: UseUbigeoParams = {}) {
  const [departamento, setDepartamento] = useState<string>(initialValues.departamento || "");
  const [provincia, setProvincia] = useState<string>(initialValues.provincia || "");
  const [distrito, setDistrito] = useState<string>(initialValues.distrito || "");

  const [provincias, setProvincias] = useState<UbigeoItem[]>([]);
  const [distritos, setDistritos] = useState<UbigeoItem[]>([]);

  useEffect(() => {
    if (departamento) {
      const listaProvincias = getProvinciasByDepartamento(departamento);
      setProvincias(listaProvincias);
      setProvincia("");
      setDistrito("");
    } else {
      setProvincias([]);
      setProvincia("");
      setDistritos([]);
      setDistrito("");
    }
  }, [departamento]);

  useEffect(() => {
    if (provincia && departamento) {
      const listaDistritos = getDistritosByProvincia(departamento, provincia);
      setDistritos(listaDistritos);
      setDistrito("");
    } else {
      setDistritos([]);
      setDistrito("");
    }
  }, [provincia, departamento]);

  return {
    departamento,
    setDepartamento,
    provincia,
    setProvincia,
    distrito,
    setDistrito,
    departamentos: departamentosData as UbigeoItem[],
    provincias,
    distritos
  };
}
