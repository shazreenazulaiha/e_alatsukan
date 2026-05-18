<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Alatsukan_model extends CI_Model {

    public function __construct() {
        parent::__construct();
        $this->load->database(); // Pastikan pangkalan data dimuat dalam autoload.php atau di sini
    }

    // Dapatkan semua alat sukan
    public function get_all_items() {
        // Commented for demo. Uncomment when DB is ready.
        return $this->db->get('alatsukan_items')->result_array();
    }

    // Dapatkan butiran satu alat sukan berdasarkan ID
    public function get_item($id) {
        return $this->db->get_where('alatsukan_items', ['id' => $id])->row_array();
    }

    // Simpan tempahan baharu
    public function insert_booking($data) {
        return $this->db->insert('alatsukan_bookings', $data);
    }

    // Dapatkan semua tempahan
    public function get_all_bookings() {
        $this->db->select('alatsukan_bookings.*, alatsukan_items.nama as nama_alat');
        $this->db->join('alatsukan_items', 'alatsukan_items.id = alatsukan_bookings.item_id');
        $this->db->order_by('alatsukan_bookings.created_at', 'DESC');
        return $this->db->get('alatsukan_bookings')->result_array();
    }
}
