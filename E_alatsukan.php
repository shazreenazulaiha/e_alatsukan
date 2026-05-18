<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class E_alatsukan extends CI_Controller {

    public function __construct() {
        parent::__construct();
        $this->load->helper('url');
        $this->load->model('Alatsukan_model'); // Uncomment apabila DB sudah bersedia
    }

    public function index() {
        $this->load->view('e_alatsukan/layout/header');
        $this->load->view('e_alatsukan/layout/sidebar');
        $this->load->view('e_alatsukan/dashboard');
        $this->load->view('e_alatsukan/layout/footer');
    }

    public function katalog() {
        $this->load->view('e_alatsukan/layout/header');
        $this->load->view('e_alatsukan/layout/sidebar');
        $this->load->view('e_alatsukan/katalog');
        $this->load->view('e_alatsukan/layout/footer');
    }

    public function tempah($item_id = null) {
        if ($item_id === null) {
            redirect('e_alatsukan/katalog');
        }
        
        $data['item_id'] = $item_id;
        // Dapatkan data dari model
        // $data['item'] = $this->Alatsukan_model->get_item($item_id);

        $this->load->view('e_alatsukan/layout/header');
        $this->load->view('e_alatsukan/layout/sidebar');
        $this->load->view('e_alatsukan/borang_tempahan', $data);
        $this->load->view('e_alatsukan/layout/footer');
    }

    public function simpan_tempahan() {
        // Logik untuk simpan tempahan ke pangkalan data
        $tarikh_pinjam = $this->input->post('tarikh_pinjam');
        $tarikh_pulang = $this->input->post('tarikh_pulang');
        $kuantiti = $this->input->post('kuantiti');
        $tujuan = $this->input->post('tujuan');

        $data = [
            'user_id' => 1, // Default to admin for demo if session not set
            'item_id' => $this->input->post('item_id'),
            'tarikh_pinjam' => $tarikh_pinjam,
            'tarikh_pulang' => $tarikh_pulang,
            'kuantiti' => $kuantiti,
            'tujuan' => $tujuan,
            'status' => 'Pending'
        ];
        $this->Alatsukan_model->insert_booking($data);

        // Set flashdata success dan redirect
        // $this->session->set_flashdata('success', 'Tempahan berjaya dihantar!');
        redirect('e_alatsukan');
    }
    
    // Halaman placeholder untuk menu admin
    public function admin_inventori() {
        $this->index();
    }
    
    public function admin_kelulusan() {
        $this->index();
    }
    
    public function tempahan() {
        $this->index();
    }
}
