package com.meioameio.backend.repository;

import com.meioameio.backend.model.Pedido;
import com.meioameio.backend.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {
    List<Pedido> findByUsuarioOrderByCriadoEmDesc(Usuario usuario);
    List<Pedido> findAllByOrderByCriadoEmDesc();

    /**
     * Troca o status só se ele ainda for o esperado, numa instrução só no banco.
     * Se o cliente cancelar no mesmo instante em que o dono avança a etapa, só um dos dois
     * acerta (o outro recebe 0 linhas alteradas), em vez de um apagar a mudança do outro.
     */
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("update Pedido p set p.status = :novo where p.id = :id and p.status = :atual")
    int trocarStatus(@Param("id") Long id, @Param("atual") int atual, @Param("novo") int novo);
}
